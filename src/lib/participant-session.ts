const STORAGE_KEY = "wnm-participant";

type ParticipantSession = Record<string, { id: string; name: string }>;

function readSessions(): ParticipantSession {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }

    const parsed = JSON.parse(raw) as ParticipantSession;
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function writeSessions(sessions: ParticipantSession): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

function notifySessionChanged(groupId: string): void {
  window.dispatchEvent(
    new CustomEvent("wnm:participant-updated", { detail: { groupId } }),
  );
}

export function getParticipantSession(groupId: string) {
  return readSessions()[groupId] ?? null;
}

export function setParticipantSession(
  groupId: string,
  participant: { id: string; name: string },
): void {
  const sessions = readSessions();
  sessions[groupId] = participant;
  writeSessions(sessions);
  notifySessionChanged(groupId);
}

export function clearParticipantSession(groupId: string): void {
  const sessions = readSessions();
  delete sessions[groupId];
  writeSessions(sessions);
  notifySessionChanged(groupId);
}
