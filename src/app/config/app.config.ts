export const AppConfig = {
  // API Base URLs
  api: {
    baseUrl: '/api',
    auth: {
      login: '/Auth/login',
      logout: '/Auth/logout',
      register: '/Auth/register'
    },
    contacts: {
      base: '/Contacts',
      statistics: '/Contacts/statistics',
      import: '/Contacts/import',
      export: '/Contacts/export',
      update: '/Contacts', // PUT /Contacts/{id}
      delete: '/Contacts', // DELETE /Contacts/{id}
      notInterested: '/Contacts', // POST /Contacts/{id}/not-interested
      responded: '/Contacts', // POST /Contacts/{id}/responded
      resend: '/Contacts' // POST /Contacts/{id}/resend
    },
    templates: {
      base: '/CampaignTemplates',           // GET (list), POST (create)
      byId: '/CampaignTemplates',           // GET, PUT, DELETE /CampaignTemplates/{id}
      systemTemplate: '/CampaignTemplates/admin/system-template' // POST (admin only)
    },
    messages: {
      send: '/Messages/send',
      templates: '/Messages/templates'
    },
    campaign: {
      start: '/Campaign/start',
      stop: '/Campaign/stop',
      status: '/Campaign/status'
    }
  },

  // Storage Keys
  storage: {
    apiKey: 'wapp_api_key',
    user: 'wapp_user',
    rememberMe: 'wapp_remember_me'
  },

  // App Settings
  settings: {
    maxMessageLength: 5000,
    defaultPageSize: 10
  }
};
