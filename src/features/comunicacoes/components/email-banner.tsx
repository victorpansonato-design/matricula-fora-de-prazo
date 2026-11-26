import logo from "@/assets/brand/unianchieta-logo-email-360w.png";

/** A cor de fundo e o nome alternativo sobrevivem ao bloqueio de imagens. */
export function EmailBanner() {
   return (
      <div style={{ backgroundColor: "#233f89", borderBottom: "3px solid #f6c735", padding: "18px 24px", color: "#fff" }}>
         <img
            src={logo}
            width={180}
            height={45}
            alt="UniAnchieta"
            style={{ display: "block", width: 180, height: 45, maxWidth: "100%", objectFit: "contain" }}
         />
      </div>
   );
}
