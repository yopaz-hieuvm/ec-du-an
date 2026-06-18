import { createContext, useContext } from "react";

const CatalogFiltersContext = createContext(null);

export const useCatalogFiltersContext = () => {
    const context = useContext(CatalogFiltersContext);

    if (!context) {
        throw new Error(
            "useCatalogFiltersContext must be used within CatalogFiltersContext.Provider"
        );
    }

    return context;
};

export default CatalogFiltersContext;
