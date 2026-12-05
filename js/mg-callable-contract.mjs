const supported = new Set([
  "getMyStudentRecord", "getMyV3Profile", "updateMyProfile", "createBooking",
  "createRazorpayOrder", "verifyRazorpayPayment", "adminReconcileBookingPayment", "getMySubscription",
  "listAvailableSubscriptionPlans", "getMyBookings", "getMyEntitlements", "cancelMySubscriptionRenewal",
  "sendTopicMessage", "listTopicMessages", "listSecureStudentTopicMessages", "adminSendTopicMessage",
  "adminSendLegacyTopicMessage", "getSecureStudentByMobile", "getMyLearningProgress", "getMyRecordings",
  "adminAddRecording", "updateLearningProgress", "getMyCertificates", "revokeCertificate",
  "listPendingBookings", "listRefundReviews", "resolveRefundReview", "listStudents",
  "approveBooking", "rejectBooking", "setMentorSettings", "approveLegacyPayment",
  "rejectLegacyPayment", "getYoutubeShowcase", "health", "getBookingSessionDashboard",
  "markPaidBookingNotificationRead", "manageBookingSession", "getBookingSessionLink", "getBookingPaymentReceipt",
  "markBookingConfirmationRead", "getBookingConversation", "sendBookingMessage", "submitBookingFeedback",
  "listBookingResources", "publishBookingResource", "getAppointmentAvailability", "getMentorAvailability",
  "updateMentorAvailability", "respondToAppointmentProposal", "getPaymentLedger", "getStudentWorkspacePreview",
  "openBookingChat", "getWorkspaceChatInbox", "markBookingChatRead", "markWorkspaceNotifications",
  "recordStudentActivity", "listStudentDirectory", "getStudentDirectoryDetail", "exportStudentDirectory",
  "submitPublicEnquiry", "claimMentorEnquiry", "getEnquiryRecommendation", "listMentorEnquiries",
  "updateMentorEnquiry", "purgeExpiredMentorEnquiries", "listMentorLearningContent", "saveMentorLearningContent",
  "getPublishedMentorLearningContent", "getMentorLearningDownload", "getPublicLearningCatalog", "registerMentorPushDevice",
  "revokeMentorPushDevice", "requestMentorReschedule",
]);

export const supportsSecureCall = name => supported.has(name);
export const allowsPublicCall = (name, data) => {
  if (["getYoutubeShowcase", "getPublicLearningCatalog", "submitPublicEnquiry"].includes(name)) return true;
  if (name === "getAppointmentAvailability") return data?.asAdmin !== true;
  return name === "getPublishedMentorLearningContent" && data?.paid !== true;
};
