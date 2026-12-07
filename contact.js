const enquiry = document.querySelector('.enquiry');

enquiry.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(enquiry);
  const services = fields.getAll('service').join(', ');
  const subject = services ? 'Project enquiry — ' + services : 'Project enquiry';
  const body = ['Hello AGX,', fields.get('brief').trim(), fields.get('name').trim()].join('\r\n\r\n');
  window.location.assign(enquiry.action + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body));
});
