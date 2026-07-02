const sendEmailMock = async ({ to, subject, text, html }) => {
  console.log('Mock email sent:', { to, subject, text, html });
  return { to, subject, text, html, sentAt: new Date() };
};

module.exports = { sendEmailMock };
