import { ProfileEffectMenu as VltProfileEffectMenu } from "vlt-ui";

export default function ProfileEffectMenu(props) {
  return (
    <VltProfileEffectMenu
      entityLabel="artist"
      agentPath="/profile-effects/agent"
      inlineStudio
      {...props}
    />
  );
}
