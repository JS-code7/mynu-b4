import type { DetailedHTMLProps, HTMLAttributes, Ref } from "react";

type ModelViewerAttributes = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
  ref?: Ref<HTMLElement & never> | Ref<unknown>;
  src?: string;
  "ios-src"?: string;
  poster?: string;
  alt?: string;
  ar?: string;
  "ar-modes"?: string;
  "ar-scale"?: string;
  "camera-controls"?: string;
  "touch-action"?: string;
  "interaction-prompt"?: string;
  "shadow-intensity"?: string;
  "shadow-softness"?: string;
  exposure?: string;
  "environment-image"?: string;
  scale?: string;
};

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": ModelViewerAttributes;
    }
  }
}
