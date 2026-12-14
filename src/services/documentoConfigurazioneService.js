import { apiRequest } from "./api";

const ENDPOINT = "/api/documenti-configurazione";

export async function getDocumentiConfigurazione(
    tipoDocumento
) {

    const params = new URLSearchParams({
        reclamo: "0",
        tipoDocumento
    });

    return apiRequest(
        `${ENDPOINT}?${params.toString()}`
    );
}

export async function salvaDocumentoConfigurazione(
    documento
) {

    return apiRequest(ENDPOINT, {
        method: "POST",
        body: JSON.stringify(documento)
    });
}

export async function aggiornaValiditaDocumento(
    id,
    valido
) {

    return apiRequest(`${ENDPOINT}/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ valido })
    });
}

export async function eliminaDocumentoConfigurazione(
    id
) {

    return apiRequest(`${ENDPOINT}/${id}`, {
        method: "DELETE"
    });
}