export const API_URL = (
    import.meta.env.VITE_API_URL || ""
).replace(/\/+$/, "");

export async function apiRequest(
    endpoint,
    options = {}
) {

    if (!API_URL) {
        throw new Error("VITE_API_URL non configurata");
    }

    const headers = new Headers(options.headers);

    if (
        options.body !== undefined &&
        !headers.has("Content-Type")
    ) {
        headers.set(
            "Content-Type",
            "application/json"
        );
    }

    const response = await fetch(
        `${API_URL}/${endpoint.replace(/^\/+/, "")}`,
        {
            ...options,
            headers
        }
    );

    const contentType =
        response.headers.get("content-type") || "";

    const data = response.status === 204
        ? null
        : contentType.includes("application/json")
            ? await response.json()
            : await response.text();

    if (!response.ok) {

        const error = new Error(
            data?.error ||
            data?.message ||
            `Errore HTTP ${response.status}`
        );

        error.status = response.status;
        error.data = data;

        throw error;
    }

    return data;
}

export async function fetchTenantData(tenantId) {

    return apiRequest(
        `/api/data/${encodeURIComponent(tenantId)}`
    );
}