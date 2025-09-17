import apiClient from './apiClient';

/**
 * Journal service for handling journal-related API calls
 */
class JournalService {
  /**
   * Get all journals
   */
  async getJournals(filters = {}) {
    const params = new URLSearchParams();
    
    if (filters.status) params.append('status', filters.status);
    if (filters.search) params.append('search', filters.search);

    const response = await apiClient.get(`/journals?${params.toString()}`);
    return response.data;
  }

  /**
   * Get a specific journal by ID
   */
  async getJournal(id) {
    const response = await apiClient.get(`/journals/${id}`);
    return response.data;
  }

  /**
   * Get active journals for submission
   */
  async getActiveJournals() {
    const response = await apiClient.get('/journals?status=active');
    return response.data;
  }
}

export default new JournalService();
