function Button({ children, onClick }){

  return (

    <button
      onClick={onClick}
      style={{
        padding:"10px 15px",
        border:"none",
        background:"#333",
        color:"#fff",
        borderRadius:"6px"
      }}
    >

      {children}

    </button>

  );

}

export default Button;