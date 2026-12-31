import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { buildNewTicket, fetchMockTickets } from '../data/mockTicketHelpers';
import { CURRENT_USER } from '../data/mockData';

const TicketContext = createContext(null);

export function TicketProvider({ children }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalSearch, setGlobalSearch] = useState('');

  useEffect(() => {
    let active = true;
    fetchMockTickets().then((data) => {
      if (active) {
        setTickets(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const addTicket = useCallback(
    (payload) => {
      const created = buildNewTicket(payload, tickets);
      setTickets((prev) => [created, ...prev]);
      return created;
    },
    [tickets]
  );

  const updateTicketStatus = useCallback((ticketId, nextStatus) => {
    setTickets((prev) =>
      prev.map((ticket) =>
        ticket.id === ticketId
          ? { ...ticket, status: nextStatus, updatedAt: new Date().toISOString() }
          : ticket
      )
    );
  }, []);

  const addComment = useCallback((ticketId, message) => {
    const trimmed = message.trim();
    if (!trimmed) return;
    setTickets((prev) =>
      prev.map((ticket) =>
        ticket.id === ticketId
          ? {
              ...ticket,
              updatedAt: new Date().toISOString(),
              comments: [
                ...ticket.comments,
                {
                  id: `CMT-${Date.now()}`,
                  author: CURRENT_USER.name,
                  role: CURRENT_USER.role,
                  message: trimmed,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : ticket
      )
    );
  }, []);

  const refreshTickets = useCallback(() => {
    setLoading(true);
    // Simulates an API refresh while preserving any locally created mock tickets.
    fetchMockTickets().then(() => {
      setLoading(false);
    });
  }, []);

  const stats = useMemo(() => {
    const total = tickets.length;
    const open = tickets.filter((t) => t.status === 'Open').length;
    const inProgress = tickets.filter(
      (t) => t.status === 'In Progress' || t.status === 'Pending'
    ).length;
    const resolved = tickets.filter(
      (t) => t.status === 'Resolved' || t.status === 'Closed'
    ).length;
    const urgent = tickets.filter(
      (t) => t.priority === 'Urgent' && t.status !== 'Resolved' && t.status !== 'Closed'
    ).length;

    return { total, open, inProgress, resolved, urgent };
  }, [tickets]);

  const value = useMemo(
    () => ({
      tickets,
      loading,
      stats,
      globalSearch,
      setGlobalSearch,
      addTicket,
      updateTicketStatus,
      addComment,
      refreshTickets,
    }),
    [tickets, loading, stats, globalSearch, addTicket, updateTicketStatus, addComment, refreshTickets]
  );

  return <TicketContext.Provider value={value}>{children}</TicketContext.Provider>;
}

export function useTickets() {
  const ctx = useContext(TicketContext);
  if (!ctx) {
    throw new Error('useTickets must be used inside a TicketProvider');
  }
  return ctx;
}
