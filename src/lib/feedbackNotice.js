// A one-off note from Ahmed asking people for a rating or feedback.
//
// While FEEDBACK_NOTICE_USER_IDS holds only his own account, the note shows to
// him alone, so he can read it live in the app before anyone else sees it.
// To open it up, empty the list: an empty list means every signed-in account
// sees the note. To switch it off entirely, delete this file, the component,
// and the three lines in App.jsx that use them.
export const FEEDBACK_NOTICE_VERSION = 'v1'
export const FEEDBACK_NOTICE_USER_IDS = ['17ed095d-8d0f-4171-962e-5e336035f6de']

export function shouldShowFeedbackNotice(userId) {
  if (!userId) return false
  if (FEEDBACK_NOTICE_USER_IDS.length === 0) return true
  return FEEDBACK_NOTICE_USER_IDS.includes(userId)
}

// Where the button sends people. His own number, the one he already publishes
// as a WhatsApp link on his GitHub profile.
export const FEEDBACK_WHATSAPP_NUMBER = '201090035266'
