import { useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";

// El PDF está en la carpeta public/. Para actualizar el CV, reemplaza ese archivo.
const CV_URL = `${import.meta.env.BASE_URL}CV_Ivo_Garnica_2026_eng.pdf`;

// Botón que despliega el CV en una ventana sobre el dashboard
export default function CvButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        size="small"
        variant="contained"
        startIcon={<DescriptionOutlinedIcon />}
        onClick={() => setOpen(true)}
      >
        Ivo Garnica
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="md"
        fullWidth
        aria-labelledby="cv-title"
      >
        <DialogTitle id="cv-title">CV · Ivo Garnica Pruzzo</DialogTitle>
        <DialogContent dividers sx={{ p: 0, height: "75vh", overflow: "hidden" }}>
          <iframe
            src={CV_URL}
            title="Ivo Garnica Pruzzo's CV"
            style={{ width: "100%", height: "100%", border: 0, display: "block" }}
          />
        </DialogContent>
        <DialogActions>
          <Button href={CV_URL} target="_blank" rel="noopener noreferrer">
            Open in new tab
          </Button>
          <Button href={CV_URL} download>
            Download
          </Button>
          <Button onClick={() => setOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
