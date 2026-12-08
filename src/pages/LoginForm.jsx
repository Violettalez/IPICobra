import { useState, useEffect } from "react";
import "../styles/LoginForm.css";
import { useNavigate } from "react-router-dom";
function LoginForm() {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [isVisiblePassword, setVisiblePassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isNotificationVisible, setNotificationVisible] = useState(false);
  const navigate = useNavigate();
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ login, password }),
      });

      const data = await response.json();

      if (data.success) {
        sessionStorage.setItem("token", data.token);
        navigate("/home");
      } else {
        setErrorMessage(data.message || "Login failed!");
        setNotificationVisible(true);

        setTimeout(() => {
          setNotificationVisible(false);

          setTimeout(() => {
            setErrorMessage("");
          }, 300);
        }, 5000);
      }
    } catch (error) {
      console.error("Error during login:", error);
      setErrorMessage("Server connection error!");
    }
  };

  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
    localStorage.setItem("theme", theme === "light" ? "dark" : "light");
  };
  return (
    <div className="registration-page">
      <div
        className={`notification-window ${isNotificationVisible ? "show" : ""}`}
      >
        <p>{errorMessage}</p>
      </div>
      <button onClick={toggleTheme} className="theme-toggle-bttn">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ display: theme === "light" ? "block" : "none" }}
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="m4.93 4.93 1.42 1.42" />
          <path d="m17.65 17.65 1.42 1.42" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m6.35 17.65-1.42 1.42" />
          <path d="m19.07 4.93-1.42 1.42" />
        </svg>

        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ display: theme === "light" ? "none" : "block" }}
        >
          <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
        </svg>
      </button>
      <div className="center-block">
        <div className="logo">
          <span>IPI</span>COBRA
        </div>
        <div className="reg-form">
          <p className="form-label">Registration Form</p>
          <div className="input-form-block">
            <p className="input-label">Login</p>
            <input
              className="input-form"
              type="text"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
            />
          </div>
          <div className="input-form-block">
            <p className="input-label">Password</p>
            <div>
              <input
                className="input-form"
                type={isVisiblePassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
                  stroke={theme === "light" ? "#000" : "#fff"}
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
                  stroke={theme === "light" ? "#000" : "#fff"}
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
          </div>
          <button className="submit-button" onClick={handleSubmit}>
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginForm;
