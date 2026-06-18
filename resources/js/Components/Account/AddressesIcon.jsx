import phoneIcon from "@/assets/icons/phone.svg";
import emailIcon from "@/assets/icons/email.svg";
import addressIcon from "@/assets/icons/address.svg";
import editIcon from "@/assets/icons/edit-pencil-red.svg";
import trashIcon from "@/assets/icons/trash-red.svg";

export default function AddressesIcon({ name }) {
    const common = "lg:h-6 lg:w-6 h-4 w-4";

    if (name === "phone") {
        return <img src={phoneIcon} alt="Phone" className={common} />;
    }

    if (name === "email") {
        return <img src={emailIcon} alt="Email" className={common} />;
    }

    if (name === "location") {
        return <img src={addressIcon} alt="Address" className={common} />;
    }

    if (name === "edit") {
        return <img src={editIcon} alt="Edit" className={common} />;
    }

    if (name === "delete") {
        return <img src={trashIcon} alt="Delete" className={common} />;
    }

    return null;
}
