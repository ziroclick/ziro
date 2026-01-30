
export const CONFIG = {
    llm: {
        endpoints: [
            'http://192.168.31.48:1234/v1',
            'http://192.168.31.50:1234/v1'
        ],
        model: 'google/gemma-3-12b',
        temperature: 0.1, // Low temperature for precise actions
    },
    user: {
        firstName: 'Jose',
        lastName: 'Daoua',
        companyName: 'opencrawl.org',
        address: "Carrer nou d'Octubre 4",
        city: 'El Puig de Santa Maria',
        zipCode: '46540',
        country: 'Spain', // Brevo might expect English names
        province: 'Valencia',
        phone: '+34 722784439',
        email: 'info@opencrawl.com',
        password: 'BrevoOpenCrawl1',
        website: 'https://opencrawl.org'
    },
    target: {
        url: 'https://onboarding.brevo.com/account/register', // Direct registration link
        goal: 'Register a new account for "opencrawl.org" and navigate to find the API Key for transactional emails.'
    }
};
