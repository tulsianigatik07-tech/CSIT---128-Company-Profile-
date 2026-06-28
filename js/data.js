/**
 * data.js — NexaCore Solutions
 * Data loading module: fetches company data from the JSON file.
 * Designed for easy backend swap — change FETCH_URL to your Node.js
 * API endpoint and everything will work without modifying other files.
 *
 * Usage:
 *   import { loadData } from './data.js';  // if using modules
 *   OR just include this script and call window.CompanyData.load()
 */

const CompanyData = (() => {
  // Cached data to avoid repeated fetches
  let cache = null;

  // ── Core fetch function ─────────────────────────────────────────
  /**
   * Fetches the company JSON (or API) and returns parsed data.
   * Uses a simple in-memory cache so we only fetch once per page load.
   * @returns {Promise<Object>} The full company data object
   */
  async function load() {
    if (cache) return cache;

    // Try Node.js API first
    try {
      const apiResponse = await fetch('/api/company');
      if (apiResponse.ok) {
        cache = await apiResponse.json();
        console.log('[CompanyData] Successfully loaded from API.');
        return cache;
      }
    } catch (e) {
      console.log('[CompanyData] API is offline, using static file fallback.');
    }

    // Fallback to static JSON file
    try {
      const isSubdir = window.location.pathname.includes('/staff/');
      const JSON_FILE_URL = isSubdir ? '../data/company.json' : 'data/company.json';
      const response = await fetch(JSON_FILE_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      cache = await response.json();
      return cache;
    } catch (error) {
      console.error('[CompanyData] Failed to load data from fallback:', error);
      throw error;
    }
  }

  // ── Convenience accessors ───────────────────────────────────────
  async function getCompany()  { const d = await load(); return d.company; }
  async function getServices() { const d = await load(); return d.services; }
  async function getTeam()     { const d = await load(); return d.team; }
  async function getAbout()    { const d = await load(); return d.about; }

  // ── Render helpers ──────────────────────────────────────────────
  /**
   * Shows a loading spinner inside a container element.
   * @param {HTMLElement} container
   */
  function showLoader(container) {
    container.innerHTML = `
      <div class="loader">
        <div class="loader-ring" aria-label="Loading..."></div>
      </div>`;
  }

  /**
   * Shows an error message inside a container element.
   * @param {HTMLElement} container
   * @param {string} message
   */
  function showError(container, message = 'Failed to load data. Please try again.') {
    container.innerHTML = `
      <div style="text-align:center; padding: 3rem; color: var(--clr-text-muted);">
        <span style="font-size:2rem;">⚠️</span>
        <p style="margin-top:1rem;">${message}</p>
      </div>`;
  }

  // Expose public API
  return { load, getCompany, getServices, getTeam, getAbout, showLoader, showError };
})();

// Make available globally
window.CompanyData = CompanyData;
