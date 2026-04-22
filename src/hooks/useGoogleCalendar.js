import { useState, useEffect, useCallback, useRef } from 'react';

const SCOPES = 'https://www.googleapis.com/auth/calendar.readonly';
const DISCOVERY_DOC = 'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest';

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
    const s = document.createElement('script');
    s.src = src; s.async = true; s.defer = true;
    s.onload = resolve; s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}

export function useGoogleCalendar() {
  const [clientId, setClientIdState] = useState(() => localStorage.getItem('gcal-client-id') || '');
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [scriptsReady, setScriptsReady] = useState(false);
  const [error, setError] = useState(null);
  const [events, setEvents] = useState([]);
  const [calendars, setCalendars] = useState([]);
  const tokenClientRef = useRef(null);

  // Load both Google scripts whenever a clientId is available
  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;

    Promise.all([
      loadScript('https://apis.google.com/js/api.js'),
      loadScript('https://accounts.google.com/gsi/client'),
    ]).then(() => new Promise(resolve => {
      window.gapi.load('client', resolve);
    })).then(() => window.gapi.client.init({ discoveryDocs: [DISCOVERY_DOC] }))
      .then(() => {
        if (!cancelled) setScriptsReady(true);
      })
      .catch(err => {
        if (!cancelled) setError(err.message);
      });

    return () => { cancelled = true; };
  }, [clientId]);

  // Wire up the token client once scripts are ready
  useEffect(() => {
    if (!scriptsReady || !clientId) return;
    tokenClientRef.current = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: SCOPES,
      callback: (resp) => {
        if (resp.error) {
          setError(`Auth error: ${resp.error}`);
          setIsLoading(false);
          return;
        }
        setIsConnected(true);
        setIsLoading(false);
        fetchEvents();
      },
    });
  }, [scriptsReady, clientId]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchEvents = useCallback(async (rangeStart, rangeEnd) => {
    if (!window.gapi?.client?.calendar) return;
    setIsLoading(true);
    setError(null);
    try {
      const now = new Date();
      const timeMin = (rangeStart || new Date(now.getFullYear(), now.getMonth() - 1, 1)).toISOString();
      const timeMax = (rangeEnd   || new Date(now.getFullYear(), now.getMonth() + 3, 0)).toISOString();

      // Fetch calendar list + primary events in parallel
      const [calResp, evtResp] = await Promise.all([
        window.gapi.client.calendar.calendarList.list({ maxResults: 20 }),
        window.gapi.client.calendar.events.list({
          calendarId: 'primary',
          timeMin, timeMax,
          showDeleted: false,
          singleEvents: true,
          maxResults: 500,
          orderBy: 'startTime',
        }),
      ]);

      setCalendars(calResp.result.items || []);
      setEvents(evtResp.result.items || []);
    } catch (err) {
      if (err.status === 401) {
        setIsConnected(false);
        setError('Session expired — please reconnect.');
      } else {
        setError(err.message || 'Failed to fetch events');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const connect = useCallback(() => {
    if (!tokenClientRef.current) { setError('Scripts not ready yet, please wait a moment.'); return; }
    setIsLoading(true);
    setError(null);
    // Empty prompt = use cached token if available, otherwise show consent
    const token = window.gapi.client.getToken();
    tokenClientRef.current.requestAccessToken({ prompt: token ? '' : 'consent' });
  }, []);

  const disconnect = useCallback(() => {
    const token = window.gapi?.client?.getToken();
    if (token?.access_token) {
      window.google.accounts.oauth2.revoke(token.access_token, () => {});
      window.gapi.client.setToken('');
    }
    setIsConnected(false);
    setEvents([]);
    setCalendars([]);
  }, []);

  const saveClientId = useCallback((id) => {
    const trimmed = id.trim();
    localStorage.setItem('gcal-client-id', trimmed);
    setClientIdState(trimmed);
    setScriptsReady(false); // re-init with new id
    setIsConnected(false);
    setError(null);
  }, []);

  const clearClientId = useCallback(() => {
    localStorage.removeItem('gcal-client-id');
    setClientIdState('');
    setScriptsReady(false);
    setIsConnected(false);
    setEvents([]);
    setError(null);
  }, []);

  return {
    clientId, saveClientId, clearClientId,
    isConnected, isLoading, scriptsReady, error,
    events, calendars,
    connect, disconnect, fetchEvents,
  };
}
