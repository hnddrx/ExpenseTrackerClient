import Dialog, { type DialogProps } from "@mui/material/Dialog";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";

export type ContextualDialogProps = DialogProps & {
  panelWidth?: number | string;
};

export function ContextualDialog({
  panelWidth = 580,
  fullScreen,
  sx,
  children,
  ...props
}: ContextualDialogProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Dialog
      {...props}
      fullScreen={fullScreen ?? isMobile}
      sx={[
        {
          "& .MuiDialog-container": {
            alignItems: { sm: "stretch" },
            justifyContent: { sm: "flex-end" }
          },
          "& .MuiDialog-paper": {
            width: { sm: panelWidth },
            maxWidth: { sm: `min(${typeof panelWidth === "number" ? `${panelWidth}px` : panelWidth}, calc(100vw - 32px))` },
            height: { sm: "calc(100% - 32px)" },
            maxHeight: { sm: "none" },
            m: { sm: 2 },
            borderRadius: { sm: 3 },
            overflow: "hidden"
          },
          "& .MuiDialogContent-root": {
            overflowY: "auto"
          }
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : [])
      ]}
    >
      {children}
    </Dialog>
  );
}
