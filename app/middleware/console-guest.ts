/** For /console/login: signed-in users go straight to the console (or their ?redirect target). */
export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn } = useUserSession()

  if (loggedIn.value) {
    return navigateTo(safeRedirect(to.query.redirect))
  }
})
