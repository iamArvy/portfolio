/** Sidebar/command-palette active state: exact match or a nested route ("/console/projects/123"). */
export function isNavActive(currentPath: string, to: string) {
  return currentPath === to || currentPath.startsWith(`${to}/`)
}
