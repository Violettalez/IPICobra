import "../styles/Employees.css";
import "../styles/printEmployees.css";
import { useState, useEffect } from "react";
import AddNewEmployeeForm from "../components/AddNewEmployeeForm";

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [positiveMessage, setPositiveMessage] = useState("");
  const [isPositiveNotificationVisible, setIsPositiveNotificationVisible] =
    useState(false);
  const [addEmployeeFormVisible, setAddEmployeeFormVisible] = useState(false);
  const [
    deleteEmployeeConfirmWindowVisible,
    setDeleteEmployeeConfirmWindowVisible,
  ] = useState(false);
  const [deleteUserId, setDeleteUserId] = useState(null);
  const [searchEmployee, setSearchEmployee] = useState("");
  const [filterEmployee, setFilterEmployee] = useState("");
  const [sortEmployee, setSortEmployee] = useState("");
  const [filterEmployeeStatus, setFilterEmployeeStatus] = useState("");

  const deleteEmployee = async () => {
    console.log("Start deleting user " + deleteUserId);
    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/deleteUser",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: deleteUserId,
          }),
        },
      );
      if (response.ok) {
        console.log("User " + deleteUserId + " successfull deleted!");
        setDeleteUserId(null);
        setDeleteEmployeeConfirmWindowVisible(false);
        getEmployees();
      }
    } catch (err) {
      console.log("Error! " + err);
    }
  };
  const archiveUser = async (userId) => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/archiveUser", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: userId,
        }),
      });
      if (res.ok) {
        getEmployees();
      } else {
        const data = await res.json();
        console.log(data.message);
      }
    } catch (error) {
      console.log("Error of archivation user with id = " + userId);
      console.error(error);
    }
  };
  const unarchiveUser = async (userId) => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/unarchiveUser", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: userId,
        }),
      });
      if (res.ok) {
        getEmployees();
      } else {
        const data = await res.json();
        console.log(data.message);
      }
    } catch (error) {
      console.log("Error of unarchivation user with id = " + userId);
      console.error(error);
    }
  };
  function getEmployees() {
    try {
      const token = sessionStorage.getItem("token");
      fetch("http://localhost:5000/api/auth/employees", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.success) {
            setEmployees(data.users);
            console.log("Employees:", data.users);
          }
        })
        .catch((error) => {
          console.error("Error fetching employees:", error);
        });
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  }

  const searchEmployees = employees.filter((employee) => {
    const search = searchEmployee.toLowerCase();

    return (
      employee.firstName.toLowerCase().includes(search) ||
      employee.lastName.toLowerCase().includes(search) ||
      employee.email.toLowerCase().includes(search) ||
      (employee.contacts && employee.contacts.includes(search)) ||
      employee.role.toLowerCase().includes(search)
    );
  });
  const filteredEmployees = searchEmployees.filter((employee) => {
    if (filterEmployee === "") return true;

    return employee.role.toLowerCase() === filterEmployee.toLowerCase();
  });

  const sortedEmployees = [...filteredEmployees].sort((a, b) => {
    if (sortEmployee === "") return 0;

    return a[sortEmployee].localeCompare(b[sortEmployee]);
  });

  const filteredEmployeesStatus = sortedEmployees.filter((employee) => {
    if (filterEmployeeStatus === "") return true;

    return employee.status.toLowerCase() === filterEmployeeStatus.toLowerCase();
  });
  const printEmployees = () => {
    window.print();
  };
  useEffect(() => {
    getEmployees();
  }, []);

  function getDateToday() {
    return new Date().toLocaleDateString("es-ES", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  return (
    <div className="page employees-page">
      <div
        className={`positive-notification-window  ${isPositiveNotificationVisible ? "show" : ""}`}
      >
        <p>{positiveMessage}</p>
      </div>
      <h1>Employees</h1>
      <div className="print-only-info">
        <p>Date: {getDateToday()}</p>
        <p>User __________________</p>
        <p>Signature __________________</p>
      </div>
      <div className="employees-actions-block">
        <div className="search-filter-sort-block">
          <div className="search">
            <input
              type="text"
              placeholder="Search..."
              value={searchEmployee}
              onChange={(e) => setSearchEmployee(e.target.value)}
            />
          </div>
          <div className="filter">
            <select
              value={filterEmployee}
              onChange={(e) => setFilterEmployee(e.target.value)}
            >
              <option value="">Filter by Role</option>
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="employee">Employee</option>
            </select>
          </div>
          <div className="filter">
            <select
              value={filterEmployeeStatus}
              onChange={(e) => setFilterEmployeeStatus(e.target.value)}
            >
              <option value="">Filter by Status</option>
              <option value="active">Active</option>
              <option value="archive">Archives</option>
            </select>
          </div>
          <div className="sort">
            <select
              value={sortEmployee}
              onChange={(e) => setSortEmployee(e.target.value)}
            >
              <option value="">Sort by</option>
              <option value="firstName">First Name</option>
              <option value="lastName">Last Name</option>
              <option value="role">Role</option>
            </select>
          </div>
        </div>
        <div className="btns-block">
          <button onClick={() => setAddEmployeeFormVisible(true)}>
            + Add Employee
          </button>
          <button type="button" onClick={() => printEmployees()}>
            Print
          </button>
        </div>
      </div>
      {filteredEmployeesStatus.length === 0 && (
        <div className="no-employees-message">
          <p>No employees found.</p>
        </div>
      )}
      {filteredEmployeesStatus.length > 0 && (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>First Name</th>
                <th>Last Name</th>
                <th>DNI/NIE</th>
                <th>N_SS</th>
                <th>Role</th>

                <th>Type</th>
                <th>Contacts</th>
                <th className="dop-info">Addition info</th>
                <th className="status">Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedEmployees.map((employee, index) => (
                <tr key={index}>
                  <td>{employee.id}</td>
                  <td>{employee.firstName}</td>
                  <td>{employee.lastName}</td>
                  <td>{employee.dni_nie}</td>
                  <td>{employee.n_ss}</td>
                  <td>{employee.role}</td>
                  <td>{employee.type}</td>
                  <td className="contscts">
                    {employee.contacts ? employee.contacts : "-"}
                  </td>
                  <td className="dop-info">{employee.dop_info}</td>
                  <td className="status">{employee.status}</td>
                  <td className="actions">
                    <button>Edit</button>
                    {employee.status == "active" && (
                      <button
                        type="button"
                        onClick={() => archiveUser(employee.id)}
                      >
                        Archive
                      </button>
                    )}
                    {employee.status == "archive" && (
                      <button
                        type="button"
                        onClick={() => unarchiveUser(employee.id)}
                      >
                        Unarchive
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteEmployeeConfirmWindowVisible(true);
                        setDeleteUserId(employee.id);
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {addEmployeeFormVisible && (
        <div className="modal-overlay">
          <AddNewEmployeeForm
            onClose={() => setAddEmployeeFormVisible(false)}
            onCloseSeccess={() => {
              setPositiveMessage(
                "CONGRATULATIONS! New employee successfully created!",
              );
              setIsPositiveNotificationVisible(true);
              getEmployees();
              setTimeout(() => {
                setIsPositiveNotificationVisible(false);
              }, 4000);
            }}
          />
        </div>
      )}
      {deleteEmployeeConfirmWindowVisible && (
        <div className="modal-overlay">
          <div className="modal-window delete-modal-overlay">
            <p>
              Do you really want to delete employee with <br /> ID ={" "}
              {deleteUserId}
            </p>
            <div className="btns-delete">
              <button
                type="button"
                className="submitDeleteBtn"
                onClick={() => deleteEmployee()}
              >
                Yes, I do
              </button>
              <button
                type="button"
                className="cancelDeleteBtn"
                onClick={() => setDeleteEmployeeConfirmWindowVisible(false)}
              >
                No, I don`t
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Employees;
