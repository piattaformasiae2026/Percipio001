import React, { useState, useEffect } from 'react';
import ClaimForm from "./components/claim/ClaimForm";
import RicercaPage from "./components/RicercaPage";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import Typography from "@mui/material/Typography";
import LeftDrawerMenu from "./components/LeftDrawerMenu";
import GestioneProcesso from './components/processi/GestioneProcesso';
import Link from "@mui/material/Link";
import VisibilityIcon from '@mui/icons-material/Visibility';
import ExcelTest from "./components/excel/ExcelTest";
import GestioneDocumentiExcel from "./components/GestioneDocumentiExcel";
import GestioneMail from "./components/GestioneMail";
import {
  Show,
  SignIn,
  SignInButton,
  UserButton
} from "@clerk/react";


function InserimentoClaim() { 
  return <div>Inserimento Claim</div>; 
} 
function RicercaClaim() {
  return <div>Ricerca Claim</div>; 
} 
function Contatti() { 
  return <div>Contatti</div>; 
}

export default function App() {
  const [activePage, setActivePage] = React.useState("claim");
  const [open, setOpen] = React.useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  const handleNavigate = (path) => {
    setActivePage(path);
    setOpen(false);
  };

  const renderPage = () => {
    switch (activePage) {
      case "ExcelTest":
        return <ExcelTest/>;
      case "Mail":
        return <GestioneMail/>;
      case "configurazioneSistema":
        return <GestioneDocumentiExcel/>;
      case "ricerca":
        return <RicercaPage setActivePage={setActivePage} setSelectedRow={setSelectedRow} />;
      case "contatti":
        return <ContattiPage />;
      case "gestione-processo":
        return (
          <GestioneProcesso
            row={selectedRow}
            setSelectedRow={setSelectedRow}
            setActivePage={setActivePage}
          />
        );
      case "gestione-claim":
        return (
          <ClaimForm
            row={selectedRow}
            setSelectedRow={setSelectedRow}
            setActivePage={setActivePage}
          />
        );
      default:
        return <RicercaPage setActivePage={setActivePage} setSelectedRow={setSelectedRow} />;
    }
  };
//console.log("selectedRow:", selectedRow);
//console.log("NumReclamo:", selectedRow?.NumReclamo);
  return (
      <>
    <Show when="signed-out">
      <SignIn />
    </Show>

    <Show when="signed-in">

      <AppBar position="fixed">
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setOpen(true)}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            {selectedRow?.NumReclamo ? (
              <>
                <Typography
                  component="span"
                  onClick={() => setActivePage("gestione-claim")}
                  sx={{
                    cursor: "pointer",
                    textDecoration: "underline",
                    display: "inline",
                  }}
                >
                  Gestione Claim Numero Reclamo - {selectedRow.NumReclamo}
                </Typography>

                <Typography
                  component="span"
                  onClick={() => setActivePage("gestione-processo")}
                  sx={{
                    cursor: "pointer",
                    display: "inline",
                    ml: 2,
                  }}
                >
                  <VisibilityIcon
                    sx={{
                      cursor: "pointer",
                      verticalAlign: "middle",
                      mr: 1,
                    }}
                  />
                  Processo Reclamo
                </Typography>
              </>
            ) : (
              "Gestione Nuovo Claim"
            )}
          </Typography>

          <Show when="signed-out">
            <SignInButton mode="modal">
              <button
                style={{
                  background: "transparent",
                  border: "1px solid white",
                  color: "white",
                  padding: "6px 14px",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Accedi
              </button>
            </SignInButton>
          </Show>

          <Show when="signed-in">
            <UserButton />
          </Show>
        </Toolbar>      
      </AppBar>

        <LeftDrawerMenu
          open={open}
          onClose={() => setOpen(false)}
          onNavigate={handleNavigate}
        />
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900 font-sans">
          <main className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-800">
               {renderPage()}
            </div>
          </main>
        </div>
    </Show>
  </>
  );
}
