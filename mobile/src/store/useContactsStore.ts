import { create } from 'zustand';
import { contactsApi, type SaveContactBody } from '../api/safety';
import type { TrustedContact } from '../types';

interface ContactsState {
  contacts: TrustedContact[];
  loading: boolean;
  error: string | null;
  fetchContacts: () => Promise<void>;
  addContact: (body: SaveContactBody) => Promise<TrustedContact>;
  updateContact: (id: string, body: Partial<SaveContactBody>) => Promise<TrustedContact>;
  removeContact: (id: string) => Promise<void>;
  reset: () => void;
}

export const useContactsStore = create<ContactsState>(set => ({
  contacts: [],
  loading: false,
  error: null,

  fetchContacts: async () => {
    set({ loading: true, error: null });
    try {
      const contacts = await contactsApi.list();
      set({ contacts, loading: false });
    } catch (e) {
      set({
        loading: false,
        error: e instanceof Error ? e.message : 'Failed to load trusted contacts.',
      });
    }
  },

  addContact: async body => {
    const contact = await contactsApi.create(body);
    set(s => ({
      contacts: [...s.contacts, contact].sort((a, b) => a.priority - b.priority),
    }));
    return contact;
  },

  updateContact: async (id, body) => {
    const updated = await contactsApi.update(id, body);
    set(s => ({
      contacts: s.contacts
        .map(c => (c.id === id ? updated : c))
        .sort((a, b) => a.priority - b.priority),
    }));
    return updated;
  },

  removeContact: async id => {
    await contactsApi.remove(id);
    set(s => ({ contacts: s.contacts.filter(c => c.id !== id) }));
  },

  reset: () => set({ contacts: [], loading: false, error: null }),
}));
