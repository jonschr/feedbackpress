// Select and assert a state through the footer's cycling buttons.
exports.presentationChoice = (scope, label) => {
  const [key, value] = ({ Left: ['side','left'], Right: ['side','right'], 'Make room': ['layout','room'], 'Overlay page': ['layout','overlay'] })[label];
  const control = scope.locator(`[data-setting="${key}"]`);
  return {
    check: async () => { if (await control.getAttribute('data-value') !== value) await control.click(); },
    isChecked: async () => await control.getAttribute('data-value') === value,
    hover: () => control.hover(), focus: () => control.focus(),
    isDisabled: () => control.isDisabled(), getAttribute: name => control.getAttribute(name),
    locator: selector => control.locator(selector)
  };
};
