export const loginRequest = async (email, password) => {

  if(email === "admin@test.com" && password === "1234"){

    return {
      user:{
        id:1,
        name:"Admin"
      },
      token:"fake-jwt-token"
    }

  }

  throw new Error("Credenciales incorrectas")

}