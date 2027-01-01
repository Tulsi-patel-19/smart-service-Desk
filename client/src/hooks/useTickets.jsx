import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import * as ticketService from '../services/ticketService';
import * as categoryService from '../services/categoryService';
import * as userService from '../services/userService';
import { normalizeRole, USER_ROLES } from '../utils/constants';

const TicketContext = createContext(null);

export function TicketProvider({ children }) {
  const { currentUser, isAuthenticated } = useAuth();
  const userId = currentUser?.id ?? null;
  const userRole = currentUser ? normalizeRole(currentUser.role) : null;

  const [tickets, setTickets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [globalSearch, setGlobalSearch] = useState('');

  const refreshTickets = useCallback(async () => {
    if (!isAuthenticated) {
      setTickets([]);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await ticketService.getTickets({ page: 1, limit: 100 });
      const fetchedTickets = response?.data?.tickets || [];
      setTickets(fetchedTickets);
    } catch (err) {
      setError(err?.message || 'Unable to load tickets from the server.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const loadReferenceData = useCallback(async () => {
    if (!isAuthenticated) {
      setCategories([]);
      setStaffList([]);
      setUsersList([]);
      return;
    }

    try {
      const catResponse = await categoryService.getCategories();
      setCategories(catResponse?.data?.categories || []);
    } catch {
      setCategories([]);
    }

    if (userRole === USER_ROLES.ADMIN) {
      try {
        const [staffRes, usersRes] = await Promise.all([
          userService.getStaffList(),
          userService.getUsersList(),
        ]);
        setStaffList(staffRes?.data?.staff || []);
        setUsersList(usersRes?.data?.users || []);
      } catch {
        setStaffList([]);
        setUsersList([]);
      }
    } else {
      setStaffList([]);
      setUsersList([]);
    }
  }, [isAuthenticated, userRole]);

  useEffect(() => {
    if (!isAuthenticated) {
      setTickets([]);
      setCategories([]);
      setStaffList([]);
      setUsersList([]);
      setError('');
      setLoading(false);
      return;
    }

    refreshTickets();
    loadReferenceData();
  }, [isAuthenticated, userId, userRole, refreshTickets, loadReferenceData]);

  const upsertTicket = useCallback((updated) => {
    if (!updated) return;
    setTickets((prev) => {
      const exists = prev.some((t) => t.id === updated.id);
      if (exists) {
        return prev.map((t) => (t.id === updated.id ? updated : t));
      }
      return [updated, ...prev];
    });
  }, []);

  const addTicket = useCallback(
    async ({ title, description, priority, category_id }) => {
      const response = await ticketService.createTicket({
        title,
        description,
        priority,
        category_id: Number(category_id),
      });
      const created = response?.data?.ticket;
      if (created) {
        upsertTicket(created);
      }
      return created;
    },
    [upsertTicket]
  );

  const updateTicket = useCallback(
    async (ticketId, updates) => {
      const response = await ticketService.updateTicket(ticketId, updates);
      const updated = response?.data?.ticket;
      if (updated) {
        upsertTicket(updated);
      }
      return updated;
    },
    [upsertTicket]
  );

  const updateTicketStatus = useCallback(
    (ticketId, nextStatus) => updateTicket(ticketId, { status: nextStatus }),
    [updateTicket]
  );

  const assignTicket = useCallback(
    async (ticketId, assignedTo) => {
      const response = await ticketService.assignTicket(ticketId, assignedTo);
      const updated = response?.data?.ticket;
      if (updated) {
        upsertTicket(updated);
      }
      return updated;
    },
    [upsertTicket]
  );

  const deleteTicket = useCallback(async (ticketId) => {
    await ticketService.deleteTicket(ticketId);
    setTickets((prev) => prev.filter((t) => t.id !== ticketId));
  }, []);

  const fetchComments = useCallback(async (ticketId) => {
    const response = await ticketService.getTicketComments(ticketId);
    return response?.data?.comments || [];
  }, []);

  const addComment = useCallback(async (ticketId, message) => {
    const trimmed = message.trim();
    if (!trimmed) return null;
    const response = await ticketService.addTicketComment(ticketId, trimmed);
    return response?.data?.comment || null;
  }, []);

  const stats = useMemo(() => {
    const total = tickets.length;
    const open = tickets.filter((t) => t.status === 'open').length;
    const inProgress = tickets.filter((t) => t.status === 'in_progress').length;
    const resolved = tickets.filter((t) => t.status === 'resolved').length;
    const highPriority = tickets.filter(
      (t) => t.priority === 'high' && t.status !== 'resolved'
    ).length;

    return { total, open, inProgress, resolved, highPriority };
  }, [tickets]);

  const value = useMemo(
    () => ({
      tickets,
      categories,
      staffList,
      usersList,
      loading,
      error,
      stats,
      globalSearch,
      setGlobalSearch,
      addTicket,
      updateTicket,
      updateTicketStatus,
      assignTicket,
      deleteTicket,
      fetchComments,
      addComment,
      refreshTickets,
      refreshReferenceData: loadReferenceData,
    }),
    [
      tickets,
      categories,
      staffList,
      usersList,
      loading,
      error,
      stats,
      globalSearch,
      addTicket,
      updateTicket,
      updateTicketStatus,
      assignTicket,
      deleteTicket,
      fetchComments,
      addComment,
      refreshTickets,
      loadReferenceData,
    ]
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
