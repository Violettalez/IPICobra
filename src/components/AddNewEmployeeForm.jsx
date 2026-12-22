import { useState } from "react";
function AddNewEmployeeForm({ onClose, onCloseSeccess }) {
  const [errorMessage, setErrorMessage] = useState("");
  const [isVisiblePassword, setVisiblePassword] = useState(false);
  const [isNotificationVisible, setIsNotificationVisible] = useState(false);

  useState(false);
  const showErrorNotification = () => {
    setIsNotificationVisible(true);
    setTimeout(() => {
      setIsNotificationVisible(false);
    }, 4000);
  };
  const validateForm = (formData) => {
    if (!formData.firstName.trim()) {
      setErrorMessage("First name is required");
      showErrorNotification();
      return false;
    }

    if (!formData.lastName.trim()) {
      setErrorMessage("Last name is required");
      showErrorNotification();
      return false;
    }

    if (!formData.role) {
      setErrorMessage("Please select a role");
      showErrorNotification();
      return false;
    }

    if (!formData.login.trim()) {
      setErrorMessage("Login is required");
      showErrorNotification();
      return false;
    } else if (!/^(?=.*[a-zA-Z])(?=.*\d).{8,}$/.test(formData.login.trim())) {
      setErrorMessage(
        "Login must contain at least 8 characters, including at least 1 letter and 1 number",
      );
      showErrorNotification();
      return false;
    }

    if (!formData.n_ss.trim()) {
      setErrorMessage("N_SS is required");
      showErrorNotification();
      return false;
    } else if (!/^\d{11,12}$/.test(formData.n_ss.trim())) {
      setErrorMessage("N_SS must contain exactly 11 or 12 numbers");
      showErrorNotification();
      return false;
    }

    if (!formData.dni_nie.trim()) {
      setErrorMessage("DNI/NIE is required");
      showErrorNotification();
      return false;
    } else if (
      !/^(?:\d{8}[A-Za-z]|[XYZ]\d{7}[A-Za-z])$/.test(formData.dni_nie.trim())
    ) {
      setErrorMessage(
        "Invalid DNI/NIE format. DNI must contain 8 numbers and 1 letter. NIE must contain 1 letter (X, Y or Z), 7 numbers and 1 letter. Try again.",
      );
      showErrorNotification();
      return false;
    }

    if (!formData.password) {
      setErrorMessage("Password is required");
      showErrorNotification();
      return false;
    } else if (
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(formData.password)
    ) {
      setErrorMessage(
        "Password must contain at least 8 characters, including 1 uppercase letter, 1 lowercase letter and 1 number",
      );
      showErrorNotification();
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = {
      firstName: e.target.firstName.value,
      lastName: e.target.lastName.value,
      dni_nie: e.target.dni_nie.value,
      n_ss: e.target.n_ss.value,
      role: e.target.role.value,
      type: e.target.type.value,
      contacts: e.target.contacts.value,
      login: e.target.login.value,
      password: e.target.password.value,
      dop_info: e.target.dop_info.value,
    };
    if (validateForm(formData)) {
      const token = sessionStorage.getItem("token");
      try {
        const response = await fetch(
          "http://localhost:5000/api/auth/addNewEmployee",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(formData),
          },
        );
        const data = await response.json();

        if (response.ok && data.success) {
          onCloseSeccess();
          onClose();
        } else {
          setErrorMessage(data.message || "Something went wrong!");
          showErrorNotification();
        }
      } catch (error) {
        console.error("Server error during creation new employee!");
        setErrorMessage("Unable to connect to the server!");
        showErrorNotification();
      }
    }
  };

  return (
    <div className="add-employee-form modal-window">
      <div
        className={`notification-window ${isNotificationVisible ? "show" : ""} `}
      >
        <p> {errorMessage}</p>
      </div>
      <h2>Add Employee</h2>
      <button className="close-modal-window-button" onClick={onClose}>
        ⛌
      </button>
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="First name" name="firstName" required />
        <input type="text" placeholder="Last name" name="lastName" required />
        <input type="text" name="dni_nie" placeholder="DNI/NIE" required />
        <input type="text" name="n_ss" placeholder="N SS" required />

        <select name="role" defaultValue="">
          <option value="" disabled>
            Select Role
          </option>
          <option value="admin">Administrator</option>
          <option value="employee">Employee</option>
          <option value="manager">Manager</option>
        </select>
        <select name="type" defaultValue="">
          <option value="" disabled>
            Select Type
          </option>
          <option value="P">Pion</option>
          <option value="OF">Official</option>
        </select>

        <input
          type="text"
          name="contacts"
          placeholder="Contacts (phone number, WhatsApp, Viber, etc)"
        />
        <input type="text" placeholder="Login" name="login" required />
        <div className="password-block">
          <input
            className="input-form"
            type={isVisiblePassword ? "text" : "password"}
            name="password"
            placeholder="Password"
          />
          <button
            type="button"
            className="show-password"
            onClick={() => setVisiblePassword(!isVisiblePassword)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--color-asphalt)"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ display: isVisiblePassword ? "none" : "block" }}
            >
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>

            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--color-asphalt)"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ display: isVisiblePassword ? "block" : "none" }}
            >
              <path d="m3 3 18 18" />
              <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
              <path d="M9.9 5.2A10.5 10.5 0 0 1 12 5c6.5 0 10 7 10 7a13.5 13.5 0 0 1-3 3.7" />
              <path d="M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7c1.1 0 2.1-.2 3-.5" />
            </svg>
          </button>
        </div>
        <textarea name="dop_info" placeholder="Other information"></textarea>
        <button type="submit" className="submitBtn">
          Add new employee
        </button>
      </form>
    </div>
  );
}
export default AddNewEmployeeForm;
