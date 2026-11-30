export function useAuth() {
  const {clear} = useUserSession()
  async function logout(){
  try {
    await clear()

    await navigateTo({
      path: '/console/login',
    })
  } catch (error) {
    console.error('Logout failed:', error)
  }
}

return {
  logout
}
}