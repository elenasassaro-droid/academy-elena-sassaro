import passport from 'passport';

// Da mettere sulle rotte protette: router.get('/x', isAuthenticated, ...)
// oppure router.use(isAuthenticated) per proteggere tutto il router
export const isAuthenticated = passport.authenticate('jwt', { session: false });
