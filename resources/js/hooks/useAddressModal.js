import { useState } from "react";

export function useAddressModal() {
    const [open, setOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);

    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deletingAddress, setDeletingAddress] = useState(null);

    const openAdd = () => {
        setEditingAddress(null);
        setOpen(true);
    };

    const openEdit = (address) => {
        setEditingAddress(address);
        setOpen(true);
    };

    const openDelete = (address) => {
        setDeletingAddress(address);
        setDeleteOpen(true);
    };

    const close = () => setOpen(false);
    const closeDelete = () => setDeleteOpen(false);

    return {
        open,
        editingAddress,
        openAdd,
        openEdit,
        close,

        deleteOpen,
        deletingAddress,
        openDelete,
        closeDelete,
    };
}
