export async function connect(
  key: string,
  refresh: () => void,
  level: (n: number) => void,
  ended: () => void,
) {
  async function call(action: string) {
    const r = await fetch("/api/session", {
      method: "POST",
      headers: { "x-draft": key, "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
      keepalive: action === "stop",
    });
    const data = await r.json();
    if (!r.ok) throw Error(data.error);
    return data;
  }
  const [{ default: rtc }, { default: rtm }] = await Promise.all([
    import("agora-rtc-sdk-ng"),
    import("agora-rtm"),
  ]);
  const client = rtc.createClient({ mode: "rtc", codec: "vp8" });
  const { appId, channel, uid, token } = await call("join");
  const bus = new rtm.RTM(appId, uid);
  let mic:
    Awaited<ReturnType<typeof rtc.createMicrophoneAudioTrack>> | undefined;
  let timer: number | undefined;
  let closed = false;
  async function stop() {
    if (closed) return;
    closed = true;
    window.clearInterval(timer);
    mic?.close();
    await Promise.allSettled([call("stop"), client.leave(), bus.logout()]);
  }
  try {
    client.on("user-published", async (user, type) => {
      if (type === "audio") {
        await client.subscribe(user, type);
        user.audioTrack?.play();
      }
    });
    client.on("user-left", () => {
      if (!closed) {
        void stop();
        ended();
      }
    });
    bus.addEventListener("message", (event) => {
      if (
        event.publisher === "talent-notifier" &&
        event.channelName === channel
      )
        refresh();
    });
    mic = await rtc.createMicrophoneAudioTrack();
    await bus.login({ token });
    await bus.subscribe(channel);
    await client.join(appId, channel, token, Number(uid));
    await client.publish(mic);
    await call("start");
    timer = window.setInterval(
      () =>
        level(
          Math.max(
            mic?.getVolumeLevel() ?? 0,
            ...client.remoteUsers.map(
              (u) => u.audioTrack?.getVolumeLevel() ?? 0,
            ),
          ),
        ),
      100,
    );
    return { stop, mute: (muted: boolean) => mic!.setMuted(muted) };
  } catch (error) {
    await stop();
    throw error;
  }
}
