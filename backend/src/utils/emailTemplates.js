export const bookingConfirmationTemplate = (booking) => `
  <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: auto; background: #FAF9F6; color: #161616; padding: 32px; border: 1px solid #E5E1D8;">
    <div style="background: #0F0F0F; color: #FFFFFF; padding: 20px; text-align: center; letter-spacing: 3px;">
      <h2 style="margin: 0; font-size: 22px;">SWAYAM CINEMATIC</h2>
      <p style="margin: 4px 0 0; font-size: 11px; color: #C6A87C;">PHOTOGRAPHY & VIDEOGRAPHY • 8055378220</p>
    </div>
    <div style="padding: 24px 0;">
      <h3 style="margin-top: 0;">Booking Confirmed</h3>
      <p>Dear ${booking.clientName},</p>
      <p>Thank you for choosing <strong>Swayam Cinematic</strong>. Your session has been reserved.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #E5E1D8;"><strong>Reference</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #E5E1D8;">${booking.bookingCode}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #E5E1D8;"><strong>Category</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #E5E1D8;">${booking.category}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #E5E1D8;"><strong>Date & Time</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #E5E1D8;">${new Date(booking.eventDate).toDateString()} (${booking.timeSlot})</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #E5E1D8;"><strong>Location</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #E5E1D8;">${booking.location}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #E5E1D8;"><strong>Total Amount</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #E5E1D8;">₹${booking.totalAmount.toLocaleString('en-IN')}</td></tr>
        <tr><td style="padding: 8px 0;"><strong>Deposit Paid</strong></td><td style="padding: 8px 0; color: #166534;"><strong>₹${booking.depositPaid.toLocaleString('en-IN')}</strong></td></tr>
      </table>
      <p style="font-size: 13px; color: #6B665E;">Need to adjust your schedule? Call or WhatsApp us at <strong>8055378220</strong>.</p>
    </div>
  </div>
`;

export const galleryReadyTemplate = ({ clientName, title, slug, pin }) => `
  <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: auto; background: #FAF9F6; color: #161616; padding: 32px; border: 1px solid #E5E1D8;">
    <div style="background: #0F0F0F; color: #FFFFFF; padding: 20px; text-align: center; letter-spacing: 3px;">
      <h2 style="margin: 0;">SWAYAM CINEMATIC</h2>
    </div>
    <div style="padding: 24px 0;">
      <h3>Your Private Proof Gallery is Ready</h3>
      <p>Hi ${clientName}, your gallery <strong>${title}</strong> is now live for proofing and selection.</p>
      <p><strong>Access Link:</strong> ${process.env.CLIENT_URL}/gallery/${slug}</p>
      <p><strong>Private PIN:</strong> <code style="background:#0F0F0F;color:#C6A87C;padding:4px 8px;">${pin}</code></p>
      <p>Mark your favorite frames and leave retouching notes directly inside the portal.</p>
    </div>
  </div>
`;