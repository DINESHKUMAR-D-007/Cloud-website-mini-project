// Check whether the user is logged in
if (sessionStorage.getItem("isLoggedIn") !== "true") {
    
        window.location.replace("login.html");
    
    }