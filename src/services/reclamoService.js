import { apiRequest } from "./api";

const aggiornaCampoReclamo = async ({
    numReclamo,
    field,
    value,
    array,
    rowId,
    rowData
}) => {

    return apiRequest(
        `/api/reclami/${numReclamo}`,
        {
            method: "PATCH",
            body: JSON.stringify({
                field,
                value,
                array,
                rowId,
                rowData
            })
        }
    );
};

export default aggiornaCampoReclamo;