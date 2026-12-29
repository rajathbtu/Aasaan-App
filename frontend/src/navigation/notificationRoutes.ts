export type NotificationUserRole = 'endUser' | 'serviceProvider';

export type NotificationRoute =
  | { screen: 'Main'; params: { screen: 'Available'; params: { highlightedRequestId: string } } }
  | { screen: 'WorkRequestDetails'; params: { id: string } };

/** Return the destination for a notification, or null when it has no action yet. */
export function getNotificationRoute(
  role: NotificationUserRole,
  notificationType: string,
  requestId?: string,
): NotificationRoute | null {
  if (!requestId) return null;

  if (role === 'serviceProvider' && notificationType === 'newRequest') {
    return {
      screen: 'Main',
      params: { screen: 'Available', params: { highlightedRequestId: requestId } },
    };
  }

  if (role === 'endUser' && notificationType === 'requestAccepted') {
    return {
      screen: 'WorkRequestDetails',
      params: { id: requestId },
    };
  }

  return null;
}
