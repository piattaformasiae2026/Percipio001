import { useEffect, useRef, useState } from "react";
//import { Spreadsheet, Worksheet } from "@jspreadsheet/react";
import * as XLSX from "xlsx";

//import "jspreadsheet/dist/jspreadsheet.css";
//import "jsuites/dist/jsuites.css";

import { supabase } from "../../services/supabaseClient";
import {
  Box,
  Tab,
  Tabs,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
} from "@mui/material";

import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";

const API_URL = import.meta.env.VITE_API_URL;

// Reclamo utilizzato per il test
const NUM_RECLAMO = 1059;

// Bucket Supabase dove sono presenti gli Excel
const SUPABASE_BUCKET = "reclami";

// Cartella degli Excel di configurazione.
// MODIFICA questa costante in base alla tua struttura reale.
const EXCEL_FOLDER = "configurazione/arera";

export default function ExcelTest() {
  const spreadsheet = useRef(null);

  const [profilazioneARERA, setProfilazioneARERA] = useState([]);
  const [worksheets, setWorksheets] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tabIndex, setTabIndex] = useState(0);
  const [tab, setTab] = useState(0);
  const [notaDialog, setNotaDialog] = useState({
    open: false,
    worksheet: "",
    nomeFile: "",
    cellAddress: "",
    value: "",
    nota: "",
    osservazione: "",
  });
  const [istruttoria, setIstruttoria] = useState([]);

  const handleSalvaAnnotazione = async () => {
    const nuovaAnnotazione = {
      nomeFile: notaDialog.nomeFile,
      cella: notaDialog.cellAddress,
      osservazioni: notaDialog.osservazione,
      note: notaDialog.nota,
    };

    const indiceEsistente = istruttoria.findIndex(
      (item) =>
        item.nomeFile === nuovaAnnotazione.nomeFile &&
        item.cella === nuovaAnnotazione.cella
    );

    let nuovaIstruttoria;

    if (indiceEsistente === -1) {
      // Nuova annotazione
      nuovaIstruttoria = [
        ...istruttoria,
        nuovaAnnotazione,
      ];
    } else {
      // Modifica annotazione esistente
      nuovaIstruttoria = [...istruttoria];

      nuovaIstruttoria[indiceEsistente] = nuovaAnnotazione;
    }

    console.log(
      "NUOVA ISTRUTTORIA:",
      nuovaIstruttoria
    );

    try {
      const response = await fetch(
        `${API_URL}/api/reclami/${NUM_RECLAMO}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            field: "istruttoria",
            value: nuovaIstruttoria,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Errore salvataggio istruttoria: HTTP ${response.status}`
        );
      }

      const result = await response.json();

      console.log(
        "ISTRUTTORIA SALVATA:",
        result
      );

      // Aggiorniamo lo stato locale solo dopo il salvataggio
      setIstruttoria(nuovaIstruttoria);

      setNotaDialog((prev) => ({
        ...prev,
        open: false,
      }));
    } catch (error) {
      console.error(
        "Errore salvataggio istruttoria:",
        error
      );

      alert(
        `Errore salvataggio annotazione: ${error.message}`
      );
    }
  };

  const handleCellDoubleClick = (params) => {
    const sheet = visibleWorksheets[tab];

    if (!sheet) {
      return;
    }

    const colIndex = params.column.getColDef().colIndex;
    const rowIndex = params.node.rowIndex;

    const cellAddress = XLSX.utils.encode_cell({
      r: rowIndex + 1,
      c: colIndex,
    });

    const nomeFile = sheet.fileName;

    const annotazioneEsistente = istruttoria.find(
      (item) =>
        item.nomeFile === nomeFile &&
        item.cella === cellAddress
    );

    console.log("CELLA SELEZIONATA:", {
      nomeFile,
      cellAddress,
      value: params.value,
      annotazioneEsistente,
    });

    setNotaDialog({
      open: true,
      worksheet: sheet.nome,
      nomeFile,
      cellAddress,
      value: params.value ?? "",
      nota: annotazioneEsistente?.note || "",
      osservazione: annotazioneEsistente?.osservazioni || "",
    });
  };
  const loadDocumentiConfigurazione = async () => {
    const response = await fetch(
      `${API_URL}/api/documenti-configurazione?reclamo=0&tipoDocumento=ARERA`
    );

    if (!response.ok) {
      throw new Error(
        `Errore recupero documenti configurazione: HTTP ${response.status}`
      );
    }

    return await response.json();
  };

  const loadExcelForDocumento = async (documento) => {
    let filePath = documento.fullPath;

    const bucketPrefix = `${SUPABASE_BUCKET}/`;

    if (filePath.startsWith(bucketPrefix)) {
      filePath = filePath.substring(bucketPrefix.length);
    }

    console.log("Bucket Supabase:", SUPABASE_BUCKET);
    console.log("Path Supabase:", filePath);

    const { data: fileData, error: downloadError } =
      await supabase.storage
        .from(SUPABASE_BUCKET)
        .download(filePath);

    if (downloadError) {
      throw new Error(
        `Errore download ${filePath}: ${downloadError.message}`
      );
    }

    const arrayBuffer = await fileData.arrayBuffer();

    const workbook = XLSX.read(arrayBuffer, {
      type: "array",
      cellDates: true,
    });

    return workbook;
  };

  /*
   * ---------------------------------------------------------
   * 1. Recupera il reclamo e profilazioneARERA
   * ---------------------------------------------------------
   */
  useEffect(() => {
    const loadProfilazioneARERA = async () => {
      try {
        const response = await fetch(
          `${API_URL}/reclami/reclamiArera/1059`
        );

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        console.log("RISPOSTA ARERA:", data);
        console.log("LISTA:", data.listaRitorno);
        console.log("ISTRUTTORIA:", data.istruttoria);

        setProfilazioneARERA(data.listaRitorno || []);
        setIstruttoria(data.istruttoria || []);

        setLoading(false);
      } catch (error) {
        console.error(
          "Errore caricamento profilazione ARERA:",
          error
        );

        setError(error.message);
      }
    };

    loadProfilazioneARERA();
  }, []);
  /*
   * ---------------------------------------------------------
   * 2. Quando abbiamo profilazioneARERA,
   *    carichiamo gli Excel
   * ---------------------------------------------------------
   */
  useEffect(() => {
    if (!profilazioneARERA.length) {
      return;
    }

    const loadExcelFiles = async () => {
      try {
        // Recupero una sola volta i documenti configurazione
        const documenti = await loadDocumentiConfigurazione();

        console.log(
          "DOCUMENTI CONFIGURAZIONE:",
          JSON.stringify(documenti, null, 2)
        );

        const result = [];

        for (const profilo of profilazioneARERA) {
          try {
            console.log(
              `Cerco documento per profilo: ${profilo.nome}`
            );

            /*
            * Per ora cerchiamo il documento tramite nomeFile.
            * Se il nome nel DB non coincide esattamente con profilo.nome,
            * sistemiamo successivamente la regola di associazione.
            */
            const documento = documenti.find(
              (doc) =>
                doc.nomeFile?.toLowerCase() ===
                `${profilo.nome}.xlsx`.toLowerCase()
            );

            if (!documento) {
              throw new Error(
                `Documento non trovato per ${profilo.nome}`
              );
            }

            console.log(
              "Documento trovato:",
              documento
            );

            // Scarica e interpreta l'Excel
            const workbook = await loadExcelForDocumento(documento);
            const sheetName = workbook.SheetNames[0];
            if (!sheetName) {
              throw new Error(
                `Il file ${documento.nomeFile} non contiene fogli`
              );
            }

            const sheet = workbook.Sheets[sheetName];
            const range = XLSX.utils.decode_range(
              sheet["!ref"] || "A1"
            );

            const rows = XLSX.utils.sheet_to_json(sheet, {
              header: 1,
              defval: "",
              raw: false,
            });
            const columnCount = range.e.c + 1;
            const rowCount = range.e.r + 1;

            const columns = [];

            for (
              let col = 0;
              col < columnCount;
              col++
            ) {
              const columnLetter =
                XLSX.utils.encode_col(col);

              let width = 120;

              if (sheet["!cols"]?.[col]?.wch) {
                width = Math.max(
                  60,
                  sheet["!cols"][col].wch * 8
                );
              }

              columns.push({
                type: "text",
                title: columnLetter,
                width,
              });
            }

            result.push({
              nome: profilo.nome,
              presente: profilo.presente,

              fileName: documento.nomeFile,
              filePath: documento.fullPath,

              excelSheetName: sheetName,

              data: rows,
              columns,

              minDimensions: [
                Math.max(columnCount, 10),
                Math.max(rowCount, 20),
              ],
            });

          } catch (err) {
            console.error(
              `Errore caricando Excel per ${profilo.nome}:`,
              err
            );

            result.push({
              nome: profilo.nome,
              presente: profilo.presente,
              data: [],
              columns: [],
              minDimensions: [10, 20],
              error: err.message,
            });
          }
        }
console.log("WORKSHEETS FINALI:", result);

result.forEach((sheet, index) => {
  console.log(
    `WORKSHEET ${index}:`,
    sheet.nome,
    "righe:",
    sheet.data?.length,
    "colonne:",
    sheet.columns?.length
  );
});
        setWorksheets(result);

      } catch (err) {
        console.error(
          "Errore caricando documenti configurazione:",
          err
        );

        setError(err.message);
      }
    };

    loadExcelFiles();
  }, [profilazioneARERA]);

  const loadExcelFiles = async () => {
    try {
      const documenti = await loadDocumentiConfigurazione();

      console.log(
        "DOCUMENTI CONFIGURAZIONE:",
        JSON.stringify(documenti, null, 2)
      );

      const result = profilazioneARERA.map((profilo) => ({
        nome: profilo.nome,
        presente: profilo.presente,
        documenti,
      }));

      setWorksheets(result);
    } catch (err) {
      console.error("Errore caricando documenti configurazione:", err);

      setWorksheets(
        profilazioneARERA.map((profilo) => ({
          nome: profilo.nome,
          presente: profilo.presente,
          data: [],
          columns: [],
          minDimensions: [10, 20],
          error: err.message,
        }))
      );
    }
  };


  /*
   * ---------------------------------------------------------
   * 3. Cerca il file Excel su Supabase
   * ---------------------------------------------------------
   */
  const loadExcelForProfilo = async (profilo) => {
    const fileName = `${profilo.nome}.xlsx`;

    console.log("Cerco configurazione documento:", fileName);

    /*
    * 1. Cerco il documento nella collection
    */
    const response = await fetch(
      `${API_URL}/documentoconfiguraziones?nomeFile=${encodeURIComponent(
        fileName
      )}`
    );

    if (!response.ok) {
      throw new Error(
        `Errore ricerca documento: HTTP ${response.status}`
      );
    }

    const documento = await response.json();

    console.log("Documento configurazione:", documento);

    if (!documento) {
      throw new Error(
        `Configurazione per ${fileName} non trovata`
      );
    }

    /*
    * 2. Recupero il fullPath da MongoDB
    */
    const filePath = documento.fullPath;

    if (!filePath) {
      throw new Error(
        `Il documento ${fileName} non contiene fullPath`
      );
    }

    console.log("Path Supabase:", filePath);

    /*
    * 3. Scarico direttamente il file da Supabase
    */
    const { data: fileData, error: downloadError } =
      await supabase.storage
        .from(SUPABASE_BUCKET)
        .download(filePath);

    if (downloadError) {
      throw new Error(
        `Errore download ${fileName}: ${downloadError.message}`
      );
    }

    /*
    * 4. Blob -> ArrayBuffer
    */
    const arrayBuffer = await fileData.arrayBuffer();

    /*
    * 5. Leggo Excel
    */
    const workbook = XLSX.read(arrayBuffer, {
      type: "array",
      cellDates: true,
    });

    /*
    * Per ora utilizziamo il primo foglio.
    */
    const sheetName = workbook.SheetNames[0];

    if (!sheetName) {
      throw new Error(
        `Il file ${fileName} non contiene fogli`
      );
    }

    const sheet = workbook.Sheets[sheetName];

    const range = XLSX.utils.decode_range(
      sheet["!ref"] || "A1"
    );

    const rows = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      defval: "",
      raw: false,
    });

    /*
    * 6. Costruisco le colonne JSpreadsheet
    */
    const columnCount = range.e.c + 1;
    const rowCount = range.e.r + 1;

    const columns = [];

    for (let col = 0; col < columnCount; col++) {
      const columnLetter = XLSX.utils.encode_col(col);

      let width = 120;

      if (sheet["!cols"]?.[col]?.wch) {
        width = Math.max(
          60,
          sheet["!cols"][col].wch * 8
        );
      }

      columns.push({
        type: "text",
        title: columnLetter,
        width,
      });
    }

    return {
      fileName,
      filePath,
      excelSheetName: sheetName,
      data: rows,
      columns,
      minDimensions: [
        Math.max(columnCount, 10),
        Math.max(rowCount, 20),
      ],
    };
  };
  /*
   * ---------------------------------------------------------
   * RENDER
   * ---------------------------------------------------------
   */

  if (loading) {
    return (
      <div style={{ padding: 80 }}>
        Caricamento reclamo {NUM_RECLAMO}...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 80 }}>
        <h3>Errore</h3>
        <p>{error}</p>
      </div>
    );
  }

  const visibleWorksheets = worksheets.filter((sheet) => {
    const configurazione = profilazioneARERA.find(
      (item) => item.nome === sheet.nome
    );

    return configurazione?.presente === 1;
  });
  return (
    <div
      style={{
        padding: "80px 20px 20px 20px",
        height: "100vh",
        boxSizing: "border-box",
      }}
    >
      <h2>
        Configurazione ARERA - Reclamo {NUM_RECLAMO}
      </h2>

      <div style={{ marginBottom: 20 }}>
        <strong>
          Elementi profilazione ARERA:
        </strong>{" "}
        {profilazioneARERA.length}
      </div>

      {profilazioneARERA.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          {profilazioneARERA.map((profilo, index) => (
            <div key={index}>
              {profilo.nome} — presente:{" "}
              {String(profilo.presente)}
            </div>
          ))}
        </div>
      )}

      {worksheets.length > 0 && (
        <Box sx={{ marginTop: 3 }}>
        <Tabs
          value={tab}
          onChange={(event, newValue) => setTab(newValue)}
          variant="scrollable"
          scrollButtons="auto"
        >
          {visibleWorksheets.map((sheet, index) => (
            <Tab
              key={`${sheet.nome}-${index}`}
              label={sheet.nome}
            />
          ))}
        </Tabs>

        {visibleWorksheets.map((sheet, index) => {
          if (tab !== index) {
            return null;
          }

          const columnCount =
            sheet.data && sheet.data.length > 0
              ? sheet.data[0].length
              : 0;

          const headers =
            sheet.data && sheet.data.length > 0
              ? sheet.data[0]
              : [];

          const rows =
            sheet.data && sheet.data.length > 1
              ? sheet.data.slice(1)
              : [];

          const columns = headers.map((header, colIndex) => ({
            field: `col_${colIndex}`,
            headerName:
              header !== undefined && header !== null
                ? String(header)
                : `Colonna ${colIndex + 1}`,
            editable: true,
            minWidth: 150,
            flex: 1,
            colIndex,
          }));

          const rowData = rows.map((row, rowIndex) => {
            const obj = {
              id: rowIndex,
            };

            row.forEach((value, colIndex) => {
              obj[`col_${colIndex}`] = value;
            });

            return obj;
          });

          return (
            <div
              key={`${sheet.nome}-${index}`}
              className="ag-theme-alpine"
              style={{
                width: "100%",
                height: "500px",
                marginTop: "16px",
              }}
            >
              {columnCount > 0 ? (
                <AgGridReact
                  rowData={rowData}
                  columnDefs={columns}
                  defaultColDef={{
                    sortable: true,
                    filter: true,
                    resizable: true,
                  }}
                  singleClickEdit={true}
                  onCellDoubleClicked={handleCellDoubleClick}
                />
              ) : (
                <div style={{ padding: "20px" }}>
                  Nessun dato disponibile
                </div>
              )}
            </div>
          );
        })}
        </Box>
      )}
  <Dialog
    open={notaDialog.open}
    onClose={() =>
      setNotaDialog((prev) => ({
        ...prev,
        open: false,
      }))
    }
    fullWidth
    maxWidth="md"
  >
  <DialogTitle>
    Annotazione cella
  </DialogTitle>

  <DialogContent>
    <Typography
      variant="body2"
      sx={{ mb: 1 }}
    >
      <Typography
        variant="body2"
        sx={{ mb: 1 }}
      >
        <strong>File:</strong>{" "}
        {notaDialog.nomeFile}
      </Typography>
      <strong>Foglio:</strong>{" "}
      {notaDialog.worksheet}
    </Typography>

    <Typography
      variant="body2"
      sx={{ mb: 1 }}
    >
      <strong>Cella:</strong>{" "}
      {notaDialog.cellAddress}
    </Typography>

    <Typography
      variant="body2"
      sx={{ mb: 3 }}
    >
      <strong>Valore:</strong>{" "}
      {String(notaDialog.value)}
    </Typography>

    <TextField
      label="Nota"
      fullWidth
      multiline
      minRows={4}
      value={notaDialog.nota}
      onChange={(event) =>
        setNotaDialog((prev) => ({
          ...prev,
          nota: event.target.value,
        }))
      }
      sx={{ mb: 3 }}
    />

    <TextField
      label="Osservazione"
      fullWidth
      multiline
      minRows={4}
      value={notaDialog.osservazione}
      onChange={(event) =>
        setNotaDialog((prev) => ({
          ...prev,
          osservazione: event.target.value,
        }))
      }
    />
  </DialogContent>

  <DialogActions>
      <Button
        onClick={() =>
          setNotaDialog((prev) => ({
            ...prev,
            open: false,
          }))
        }
      >
        Annulla
      </Button>

      <Button
        variant="contained"
        onClick={handleSalvaAnnotazione}
      >
        Salva
      </Button>
    </DialogActions>
  </Dialog>
    </div>
  );
}