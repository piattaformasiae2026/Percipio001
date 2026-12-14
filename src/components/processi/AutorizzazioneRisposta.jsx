import { useState } from "react";
import {
  Box,
  Button,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";

const MAX_FILE_SIZE = 1_000_000; // 1 MB

export default function AutorizzazioneRisposta({
  idReclamo,
  idFileIstruttoria,
  idFileMaster,
  idRischio = 0,
  tipoDoc = "",
}) {
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      setFile(null);
      return;
    }

    // Equivalente a controllaSize()
    if (selectedFile.size > MAX_FILE_SIZE) {
      alert("Il massimo upload consentito è 1M");
      event.target.value = "";
      setFile(null);
      return;
    }

    setFile(selectedFile);
    setMessage("");
  };

  const caricaFile = () => {
    if (!file) {
      alert("Selezionare un file");
      return;
    }

    setUploading(true);
    setProgress(0);
    setMessage("");

    const formData = new FormData();

    formData.append("files", file);
    formData.append("ID_RECLAMO", idReclamo);
    formData.append(
      "ID_FILE_ISTRUTTORIA",
      idFileIstruttoria
    );
    formData.append("ID_TIPO_FILE", "8");

    const xhr = new XMLHttpRequest();

    const apiUrl =
      `${import.meta.env.VITE_API_URL}/api/reclami/${idReclamo}/files`;

    xhr.open("POST", apiUrl);

    // Equivalente di:
    //
    // myXhr.upload.addEventListener(
    //   'progress',
    //   ...
    // )

    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) {
        const percent =
          (event.loaded / event.total) * 100;

        setProgress(percent);
      }
    });

    xhr.onload = () => {
      setUploading(false);

      if (xhr.status >= 200 && xhr.status < 300) {
        setProgress(100);
        setMessage("Upload completato");

        // Equivalente a:
        //
        // caricaFoglio(
        //   idRischio,
        //   0,
        //   0,
        //   tipoDoc,
        //   this
        // );

        caricaFoglio();

        alert("successo");
      } else {
        setMessage("Errore durante l'upload");
        alert("errore");
      }
    };

    xhr.onerror = () => {
      setUploading(false);
      setMessage("Errore durante l'upload");

      // Nel vecchio codice caricaFoglio()
      // veniva chiamato anche in caso di errore.
      caricaFoglio();

      alert("errore");
    };

    xhr.send(formData);
  };

  const caricaFoglio = () => {
    /*
     * Qui dobbiamo decidere cosa deve fare
     * la nuova versione React.
     *
     * Probabilmente:
     * - ricaricare i dati del reclamo
     * - aggiornare la lista dei file
     * - oppure aggiornare il componente padre
     */
    console.log("Aggiorna foglio", {
      idRischio,
      tipoDoc,
    });
  };

  const salvaRisposta = async () => {
    /*
     * Da implementare sulla base della vecchia
     * funzione salvaRisposta().
     */
    console.log("Salva risposta", {
      idReclamo,
      idFileMaster,
    });
  };

  const apriDocumento = (tipo) => {
    const url =
      `${import.meta.env.VITE_API_URL}/api/reclami/` +
      `${idReclamo}/files/${idFileMaster}/${tipo}`;

    window.open(
      url,
      "popup",
      "width=600,height=600"
    );
  };

  const pdfUrl =
    `${import.meta.env.VITE_API_URL}/api/reclami/` +
    `${idReclamo}/files/${idFileMaster}/pdf`;

  return (
    <Box sx={{ width: "100%" }}>
      <Stack spacing={2}>

        <Typography variant="h6">
          Comunicazione
        </Typography>

        {/* Upload */}
        <Box>
          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
          >
            <input
              type="file"
              onChange={handleFileChange}
              disabled={uploading}
            />

            <Button
              variant="contained"
              color="secondary"
              onClick={caricaFile}
              disabled={!file || uploading}
            >
              Upload
            </Button>
          </Stack>

          {file && (
            <Typography
              variant="body2"
              sx={{ mt: 1 }}
            >
              {file.name}
            </Typography>
          )}

          {uploading && (
            <Box sx={{ mt: 2 }}>
              <LinearProgress
                variant="determinate"
                value={progress}
              />

              <Typography
                variant="body2"
                sx={{ mt: 0.5 }}
              >
                {Math.round(progress)}%
              </Typography>
            </Box>
          )}

          {message && (
            <Typography
              variant="body2"
              sx={{ mt: 1 }}
            >
              {message}
            </Typography>
          )}
        </Box>

        {/* Salva documento */}
        <Box>
          <Button
            variant="contained"
            color="primary"
            onClick={salvaRisposta}
          >
            Salva Documento
          </Button>
        </Box>

        {/* PDF / DOC */}
        <Stack
          direction="row"
          spacing={1}
        >
          <Button
            variant="outlined"
            onClick={() => apriDocumento("pdf")}
          >
            PDF
          </Button>

          <Button
            variant="outlined"
            onClick={() => apriDocumento("doc")}
          >
            DOCX
          </Button>
        </Stack>

        {/* Visualizzazione PDF */}
        <Box
          component="iframe"
          title="PDF"
          src={pdfUrl}
          sx={{
            width: "100%",
            height: 600,
            border: 0,
          }}
        />

      </Stack>
    </Box>
  );
}
