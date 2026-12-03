import { useEffect, useState } from "react";

function Home() {
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    if (!token) {
      window.location.href = "/login";
    }
    getUserData();
  }, []);

  const getUserData = async () => {
    try {
      const token = sessionStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/auth/user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      });
      const data = await response.json();
      setUserData(data.user);
      console.log("User data:", data);
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };
  return (
    <div>
      <h1>
        Добро пожаловать! {userData?.firstName} {userData?.lastName}
      </h1>
      <p>Вы успешно вошли в систему.</p>
    </div>
  );
}

export default Home;
