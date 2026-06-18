import { useMemo } from "react";

const buildGroupMap = (groups = []) =>
    (groups ?? []).reduce((acc, group) => {
        if (group && group.id) {
            acc[group.id] = group;
        }

        return acc;
    }, {});

const useCatalogFilterGroups = (filters = {}) => {
    const { groups } = filters ?? {};

    return useMemo(() => buildGroupMap(groups), [groups]);
};

export default useCatalogFilterGroups;
