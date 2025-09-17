import apiClient from './apiClient';

/**
 * Manuscript service for handling manuscript-related API calls
 */
class ManuscriptService {
  /**
   * Get manuscripts with optional filters
   */
  async getManuscripts(filters = {}) {
    const params = new URLSearchParams();
    
    if (filters.status) params.append('status', filters.status);
    if (filters.journal_id) params.append('journal_id', filters.journal_id);
    if (filters.search) params.append('search', filters.search);
    if (filters.per_page) params.append('per_page', filters.per_page);
    if (filters.page) params.append('page', filters.page);

    const response = await apiClient.get(`/manuscripts?${params.toString()}`);
    return response.data;
  }

  /**
   * Get a specific manuscript by ID
   */
  async getManuscript(id) {
    const response = await apiClient.get(`/manuscripts/${id}`);
    return response.data;
  }

  /**
   * Submit a new manuscript
   */
  async submitManuscript(manuscriptData) {
    const formData = new FormData();
    
    // Add manuscript fields
    formData.append('title', manuscriptData.title);
    formData.append('abstract', manuscriptData.abstract);
    formData.append('journal_id', manuscriptData.journal_id);
    formData.append('submission_notes', manuscriptData.submission_notes || '');
    
    // Add keywords as JSON
    formData.append('keywords', JSON.stringify(manuscriptData.keywords));
    
    // Add authors as JSON
    formData.append('authors', JSON.stringify(manuscriptData.authors));
    
    // Add manuscript file
    if (manuscriptData.manuscript_file) {
      formData.append('manuscript_file', manuscriptData.manuscript_file);
    }

    const response = await apiClient.post('/manuscripts', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  }

  /**
   * Update an existing manuscript (for revisions)
   */
  async updateManuscript(id, manuscriptData) {
    const formData = new FormData();
    
    // Add updated fields
    if (manuscriptData.title) formData.append('title', manuscriptData.title);
    if (manuscriptData.abstract) formData.append('abstract', manuscriptData.abstract);
    if (manuscriptData.keywords) formData.append('keywords', JSON.stringify(manuscriptData.keywords));
    if (manuscriptData.authors) formData.append('authors', JSON.stringify(manuscriptData.authors));
    if (manuscriptData.revision_notes) formData.append('revision_notes', manuscriptData.revision_notes);
    
    // Add new manuscript file if provided
    if (manuscriptData.manuscript_file) {
      formData.append('manuscript_file', manuscriptData.manuscript_file);
    }

    const response = await apiClient.post(`/manuscripts/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  }

  /**
   * Delete a manuscript
   */
  async deleteManuscript(id) {
    const response = await apiClient.delete(`/manuscripts/${id}`);
    return response.data;
  }

  /**
   * Download manuscript file
   */
  async downloadManuscript(id) {
    const response = await apiClient.get(`/manuscripts/${id}/download`);
    return response.data;
  }

  /**
   * Get author's manuscripts
   */
  async getAuthorManuscripts(filters = {}) {
    const params = new URLSearchParams();
    
    if (filters.status) params.append('status', filters.status);
    if (filters.per_page) params.append('per_page', filters.per_page);
    if (filters.page) params.append('page', filters.page);

    const response = await apiClient.get(`/manuscripts/author?${params.toString()}`);
    return response.data;
  }

  /**
   * Search manuscripts
   */
  async searchManuscripts(query) {
    const response = await apiClient.get(`/manuscripts/search?q=${encodeURIComponent(query)}`);
    return response.data;
  }
}

export default new ManuscriptService();
