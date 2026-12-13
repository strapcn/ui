// Page IDs also identify bookmarks from the original hash-based demo.
export const tabs = {
  dashboard: 'Overview',
  analytics: 'Analytics',
  reports: 'Reports',
  notifications: 'Notifications'
};

export const links = [
  ['dashboard', 'Dashboard', 'layout-dashboard'],
  ['tasks', 'Tasks', 'list-checks'],
  ['apps', 'Apps', 'package'],
  ['chats', 'Chats', 'messages-square'],
  ['users', 'Users', 'users']
];
export const topLinks = [
  ['dashboard', 'Overview', 'layout-dashboard'],
  ['customers', 'Customers', 'contact'],
  ['products', 'Products', 'shopping-bag'],
  ['settings', 'Settings', 'settings']
];
export const auth = [
  ['sign-in', 'Sign In'],
  ['sign-in-2', 'Sign In (Two Columns)'],
  ['sign-up', 'Sign Up'],
  ['forgot-password', 'Forgot Password'],
  ['otp', 'OTP']
];

export const sections = [
  ['settings', 'Profile', 'user-round-cog', 'This is how others will see you in the workspace.'],
  ['settings/account', 'Account', 'wrench', 'Update your name and regional preferences.'],
  ['settings/appearance', 'Appearance', 'palette', 'Choose the font and theme for the dashboard.'],
  ['settings/notifications', 'Notifications', 'bell', 'Choose which updates you want to see in the demo.'],
  ['settings/display', 'Display', 'monitor', 'Show or hide shortcuts in the sidebar.']
];

export const errors = {
  401: ['Unauthorized', 'Please sign in to access this page.'],
  403: ['Forbidden', 'You don’t have permission to view this resource.'],
  404: ['Page not found', 'The page you’re looking for may have moved.'],
  500: ['Internal server error', 'Something went wrong while processing the request.'],
  503: ['Under maintenance', 'We’re making a few improvements. Please try again later.']
};

export const errorLinks = Object.keys(errors).map((code) => [code, `${code} – ${errors[code][0]}`]);
export const help = ['help', 'Help Center', 'circle-help'];
export const commands = [
  ...links,
  ...topLinks.slice(1, 3),
  ...sections,
  help,
  ...auth,
  ...errorLinks,
  ...Object.keys(tabs)
    .slice(1)
    .map((id) => [id, tabs[id], 'chart-no-axes-column'])
];

export const routes = commands.map(([id]) => (id === 'dashboard' ? '' : id));
export function fileName(route) {
  return (route || 'index').replaceAll('/', '-') + '.html';
}
export function pageUrl(id, base) {
  const route = id === 'dashboard' ? '' : id;
  return base ? base + (route ? route + '/' : '') : fileName(route);
}
