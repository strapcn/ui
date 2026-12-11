export function initializeOtpGroups(element) {
  const slots = element.querySelector(':scope > .otp-slots');
  if (!slots) return;
  let group;
  for (const node of [...slots.children]) {
    if (!node.classList.contains('otp-slot')) {
      group = null;
      continue;
    }
    if (!group) {
      group = document.createElement('div');
      group.className = 'otp-slot-group';
      node.before(group);
    }
    group.append(node);
  }
}
