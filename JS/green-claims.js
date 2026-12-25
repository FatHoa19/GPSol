// DỮ LIỆU CHỨNG NHẬN (CERTIFICATIONS) & CAM KẾT MINH CHỨNG (CLAIMS)
// Làm chứng cho từng green-tag (filters) trong Thẻ căn cước xanh của sản phẩm GPSol.
// Mô hình tham chiếu Provenance: phân biệt rõ
// - "verified"  (Chứng nhận độc lập / Certification — tổ chức thứ ba đánh giá)
// - "evidenced" (Cam kết có minh chứng / Product claim — gian hàng & NSX nộp hồ sơ, GPSol rà soát)

const GreenClaims = (function () {
  // Bảng màu pastel & họa tiết banner theo chủ đề (gắn với từng nhóm green-tag)
  const THEMES = {
    compost: {
      key: "compost",
      bg: "#dff4ec",
      stroke: "#9fd8c5",
      accent: "#166b52",
      pillBg: "#c9ece0",
      pillText: "#134d3c"
    },
    material: {
      key: "material",
      bg: "#f9e8dc",
      stroke: "#e8c0a4",
      accent: "#8c4a1c",
      pillBg: "#f5d7c1",
      pillText: "#5f2f0d"
    },
    botanical: {
      key: "botanical",
      bg: "#e6f2d9",
      stroke: "#b8d69a",
      accent: "#2f6b3b",
      pillBg: "#d4e8bf",
      pillText: "#1e4a29"
    },
    water: {
      key: "water",
      bg: "#ddf0f7",
      stroke: "#9fd0e4",
      accent: "#145d7a",
      pillBg: "#c5e5f2",
      pillText: "#10465c"
    },
    durability: {
      key: "durability",
      bg: "#e8e7f6",
      stroke: "#bab8e2",
      accent: "#3d3985",
      pillBg: "#d7d5f0",
      pillText: "#2c2863"
    },
    fairness: {
      key: "fairness",
      bg: "#fbf0d4",
      stroke: "#e8cb82",
      accent: "#855910",
      pillBg: "#f5e2b0",
      pillText: "#5c3d08"
    }
  };

  // Banner SVG dạng nét tối giản (nhẹ, sắc nét ở mọi kích thước)
  function bannerSvg(themeKey) {
    const t = THEMES[themeKey] || THEMES.compost;
    switch (themeKey) {
      case "compost":
        return `
          <svg viewBox="0 0 280 72" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="280" height="72" fill="${t.bg}"/>
            <path d="M-10 56 C 45 20, 95 76, 155 42 C 205 14, 245 58, 290 34" fill="none" stroke="${t.stroke}" stroke-width="5" stroke-linecap="round"/>
            <path d="M18 68 C 46 28, 86 14, 114 20 C 102 52, 68 68, 18 68 Z" fill="none" stroke="${t.stroke}" stroke-width="4" stroke-linejoin="round"/>
            <circle cx="232" cy="24" r="24" fill="none" stroke="${t.stroke}" stroke-width="4"/>
            <path d="M220 24 a12 12 0 0 1 20 -8 M244 24 a12 12 0 0 1 -20 8" fill="none" stroke="${t.stroke}" stroke-width="3.5" stroke-linecap="round"/>
          </svg>`;
      case "material":
        return `
          <svg viewBox="0 0 280 72" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="280" height="72" fill="${t.bg}"/>
            <circle cx="48" cy="36" r="26" fill="none" stroke="${t.stroke}" stroke-width="4.5"/>
            <path d="M30 54 L66 18" stroke="${t.stroke}" stroke-width="4.5" stroke-linecap="round"/>
            <rect x="118" y="-12" width="18" height="96" rx="9" fill="${t.stroke}" opacity="0.55"/>
            <rect x="150" y="14" width="18" height="72" rx="9" fill="${t.stroke}" opacity="0.75"/>
            <rect x="182" y="-6" width="18" height="92" rx="9" fill="${t.stroke}" opacity="0.45"/>
            <circle cx="242" cy="48" r="22" fill="none" stroke="${t.stroke}" stroke-width="4"/>
          </svg>`;
      case "botanical":
        return `
          <svg viewBox="0 0 280 72" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="280" height="72" fill="${t.bg}"/>
            <path d="M28 66 C 28 24, 68 8, 108 12 C 104 48, 72 68, 28 66 Z" fill="none" stroke="${t.stroke}" stroke-width="4.5" stroke-linejoin="round"/>
            <path d="M28 66 C 54 44, 78 28, 104 16" fill="none" stroke="${t.stroke}" stroke-width="3.5" stroke-linecap="round"/>
            <path d="M186 72 C 184 36, 214 14, 258 10 C 254 46, 224 70, 186 72 Z" fill="none" stroke="${t.stroke}" stroke-width="4.5" stroke-linejoin="round"/>
            <circle cx="146" cy="24" r="10" fill="none" stroke="${t.stroke}" stroke-width="3.5"/>
            <circle cx="158" cy="52" r="14" fill="none" stroke="${t.stroke}" stroke-width="3.5"/>
          </svg>`;
      case "water":
        return `
          <svg viewBox="0 0 280 72" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="280" height="72" fill="${t.bg}"/>
            <path d="M-8 30 Q 28 12, 64 30 T 136 30 T 208 30 T 288 30" fill="none" stroke="${t.stroke}" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M-8 52 Q 28 34, 64 52 T 136 52 T 208 52 T 288 52" fill="none" stroke="${t.stroke}" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M234 10 C 234 10, 252 32, 252 43 A 18 18 0 0 1 216 43 C 216 32, 234 10, 234 10 Z" fill="${t.bg}" stroke="${t.stroke}" stroke-width="4"/>
          </svg>`;
      case "durability":
        return `
          <svg viewBox="0 0 280 72" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="280" height="72" fill="${t.bg}"/>
            <path d="M52 10 L82 22 V42 C82 56, 68 64, 52 70 C36 64, 22 56, 22 42 V22 Z" fill="none" stroke="${t.stroke}" stroke-width="4.5" stroke-linejoin="round"/>
            <circle cx="164" cy="36" r="24" fill="none" stroke="${t.stroke}" stroke-width="4" stroke-dasharray="10 6"/>
            <path d="M214 54 L234 18 L254 54 Z" fill="none" stroke="${t.stroke}" stroke-width="4" stroke-linejoin="round"/>
          </svg>`;
      case "fairness":
      default:
        return `
          <svg viewBox="0 0 280 72" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="280" height="72" fill="${t.bg}"/>
            <path d="M30 56 H106 M68 16 V56 M40 26 H96" fill="none" stroke="${t.stroke}" stroke-width="4.5" stroke-linecap="round"/>
            <circle cx="182" cy="36" r="22" fill="none" stroke="${t.stroke}" stroke-width="4.5"/>
            <path d="M174 36 H190 M182 28 V44" stroke="${t.stroke}" stroke-width="3.5" stroke-linecap="round"/>
            <circle cx="242" cy="24" r="14" fill="none" stroke="${t.stroke}" stroke-width="4"/>
          </svg>`;
    }
  }

  // Biểu trưng tròn (emblem) hiển thị ở góc phải card & đầu modal
  function emblemHtml(emblem) {
    return `
      <span class="claim-emblem claim-emblem--${emblem.tone || "green"}" aria-hidden="true">
        <span class="claim-emblem-code">${emblem.code}</span>
        ${emblem.sub ? `<span class="claim-emblem-sub">${emblem.sub}</span>` : ""}
      </span>
    `;
  }

  // Thư viện chứng nhận & cam kết minh chứng chuẩn hóa
  const CATALOG = {
    // --- BIODEGRADABLE (Tự hủy sinh học) ---
    ok_compost_industrial: {
      id: "ok_compost_industrial",
      greenTag: "biodegradable",
      type: "certification",
      typeLabel: "Chứng nhận độc lập",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "compost",
      title: "OK Compost Industrial",
      emblem: { code: "EN", sub: "13432", tone: "compost" },
      summary: "Đạt chuẩn châu Âu EN 13432 về phân hủy sinh học hoàn toàn trong điều kiện ủ công nghiệp, không để lại vi nhựa.",
      scheme: {
        org: "TÜV AUSTRIA · Tiêu chuẩn EN 13432",
        standardCode: "EN 13432 / ISO 17088",
        name: "Chứng nhận bao bì tự hủy sinh học công nghiệp",
        definition: "EN 13432 đánh giá khả năng phân rã sinh học của vật liệu sinh học (như PLA, PBAT, tinh bột ngô/sắn) thành CO₂, nước và sinh khối trong vòng 6 tháng ở trạm ủ compost, đồng thời kiểm soát nghiêm ngặt hàm lượng kim loại nặng và độc tính sinh thái.",
        criteria: [
          "Phân hủy sinh học tối thiểu 90% khối lượng hữu cơ trong vòng 180 ngày.",
          "Độ phân rã cơ học: >90% mẫu lọt qua sàng 2mm sau 12 tuần ủ.",
          "Không chứa nhựa PE/PP truyền thống và không gây độc cho cây trồng sau khi ủ."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Giấy chứng nhận từ tổ chức kiểm định độc lập",
        docTitle: "Hồ sơ thử nghiệm phân hủy sinh học EN 13432",
        auditNote: "Mẫu vật liệu lô hàng đã được đối chiếu thành phần polymer sinh học (PLA/PBAT + tinh bột) và giấy chứng nhận còn hiệu lực từ nhà sản xuất."
      },
      howVerified: "Tổ chức chứng nhận độc lập (TÜV AUSTRIA / phòng thử nghiệm đạt chuẩn ISO 17025) kiểm nghiệm trực tiếp vật liệu; GPSol đối chiếu mã chứng nhận theo từng lô sản phẩm."
    },

    compostable_bagasse: {
      id: "compostable_bagasse",
      greenTag: "biodegradable",
      type: "certification",
      typeLabel: "Chứng nhận độc lập",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "compost",
      title: "Compostable Bã Mía",
      emblem: { code: "D6400", sub: "BPI", tone: "compost" },
      summary: "Vật liệu sợi bã mía ép tự nhiên đạt chuẩn ASTM D6400 / EN 13432, phân hủy sau 45–90 ngày và không phủ PFAS.",
      scheme: {
        org: "BPI / TÜV · ASTM D6400 & EN 13432",
        standardCode: "ASTM D6400 · PFAS-Free",
        name: "Chứng nhận bao bì thực phẩm sợi thực vật tự hủy",
        definition: "Tiêu chuẩn quốc tế dành cho hộp, tô, đĩa dùng một lần làm từ phụ phẩm nông nghiệp (bã mía). Yêu cầu vật liệu không tráng lớp nhựa PE chống thấm và không dùng hóa chất chống dầu PFAS.",
        criteria: [
          "100% sợi thực vật bã mía tái chế từ ngành mía đường, không tẩy trắng clo.",
          "Phân hủy hoàn toàn trong môi trường ủ sinh học trong 45–90 ngày.",
          "An toàn tiếp xúc thực phẩm nóng tới 100°C, không thôi nhiễm styrene như hộp xốp."
        ],
        validUntil: "09/2027"
      },
      evidence: {
        classification: "Chứng nhận phân hủy sinh học & kiểm nghiệm an toàn thực phẩm",
        docTitle: "Chứng nhận ASTM D6400 & Kết quả kiểm nghiệm không PFAS",
        auditNote: "Đã xác nhận không có lớp phủ màng nhựa PE và đạt ngưỡng an toàn thôi nhiễm nhiệt."
      },
      howVerified: "Phòng thử nghiệm độc lập đánh giá cả khả năng phân hủy sinh học lẫn độ an toàn khi đựng thực phẩm nóng."
    },

    oecd_301b_biodeg: {
      id: "oecd_301b_biodeg",
      greenTag: "biodegradable",
      type: "certification",
      typeLabel: "Chứng nhận độc lập",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "compost",
      title: "OECD 301B · Tự hủy nhanh",
      emblem: { code: "OECD", sub: "301B", tone: "compost" },
      summary: "Hoạt chất làm sạch phân hủy sinh học nhanh trên 90% trong 28 ngày theo quy chuẩn thử nghiệm OECD 301B.",
      scheme: {
        org: "Phòng thử nghiệm chuẩn OECD",
        standardCode: "OECD TG 301B",
        name: "Thử nghiệm khả năng phân hủy sinh học dễ dàng (Readily Biodegradable)",
        definition: "OECD 301B là phương pháp chuẩn toàn cầu đo tốc độ phân hủy của chất hoạt động bề mặt trong nước thải sinh hoạt nhờ vi sinh vật tự nhiên.",
        criteria: [
          "Tỷ lệ phân hủy sinh học đạt ≥ 60% trong 10 ngày đầu và >90% sau 28 ngày.",
          "Không để lại chất hoạt động bề mặt tồn dư bền vững trong nguồn nước.",
          "Sử dụng enzyme sinh học hoặc saponin thực vật thay thế chất tẩy hóa dầu."
        ],
        validUntil: "06/2027"
      },
      evidence: {
        classification: "Báo cáo thử nghiệm phòng lab chuẩn ISO/IEC 17025",
        docTitle: "Kết quả thử nghiệm phân hủy sinh học OECD 301B",
        auditNote: "Công thức sản phẩm và phiếu an toàn hóa chất (MSDS) đã được đối chiếu với bảng thành phần công bố."
      },
      howVerified: "Đơn vị kiểm nghiệm độc lập thực hiện thử nghiệm phân hủy sinh học trong môi trường nước 28 ngày theo quy trình OECD."
    },

    ok_compost_home: {
      id: "ok_compost_home",
      greenTag: "biodegradable",
      type: "certification",
      typeLabel: "Chứng nhận độc lập",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "compost",
      title: "Tự hủy tự nhiên tại nhà",
      emblem: { code: "HOME", sub: "COMPOST", tone: "compost" },
      summary: "Vật liệu hữu cơ thuần tự nhiên (tre, gỗ mộc, xơ mướp, sáp ong, giấy nguyên sinh) phân hủy trực tiếp trong đất vườn.",
      scheme: {
        org: "OK Compost HOME / Kiểm định vật liệu mộc",
        standardCode: "TUV HOME · Natural Fiber",
        name: "Tiêu chuẩn tự hủy sinh học ở nhiệt độ môi trường",
        definition: "Khác với compost công nghiệp cần nhiệt độ cao, vật liệu đạt chuẩn Home Compost phân hủy tự nhiên ngay trong đất hoặc thùng ủ tại gia mà không cần xử lý nhiệt đặc biệt.",
        criteria: [
          "100% vật liệu tự nhiên không sơn phủ PU/nhựa tổng hợp ngăn phân hủy.",
          "Phân hủy sinh học hoàn toàn ở nhiệt độ môi trường thường (20–30°C).",
          "Không phát sinh hạt vi nhựa hay hóa chất độc hại xuống đất."
        ],
        validUntil: "11/2027"
      },
      evidence: {
        classification: "Hồ sơ chứng nhận vật liệu & kiểm định không sơn phủ tổng hợp",
        docTitle: "Báo cáo thành phần vật liệu tự nhiên & thử nghiệm ủ tự nhiên",
        auditNote: "Đã kiểm tra quy trình xử lý nhiệt/phơi khô tự nhiên, xác nhận không tẩm hóa chất chống mốc độc hại."
      },
      howVerified: "Tổ chức kiểm định vật liệu xác nhận thành phần 100% hữu cơ tự nhiên và không có lớp phủ polymer tổng hợp."
    },

    // --- PLASTIC-FREE (Không nhựa) ---
    fsc_plastic_free: {
      id: "fsc_plastic_free",
      greenTag: "plastic-free",
      type: "certification",
      typeLabel: "Chứng nhận độc lập",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "material",
      title: "FSC® 100% · Gỗ & Tre Mộc",
      emblem: { code: "FSC", sub: "100%", tone: "material" },
      summary: "Nguyên liệu tre và gỗ rừng trồng được quản lý bền vững chuẩn FSC®, thay thế hoàn toàn thân nhựa dùng một lần.",
      scheme: {
        org: "Forest Stewardship Council® (FSC)",
        standardCode: "FSC-C · Chain of Custody",
        name: "Chứng nhận nguồn gỗ & tre rừng trồng bền vững",
        definition: "Chứng nhận FSC® đảm bảo nguồn tre/gỗ được khai thác có trách nhiệm, bảo vệ đa dạng sinh học rừng và thay thế vật liệu nhựa hóa dầu trong đồ dùng hàng ngày.",
        criteria: [
          "Truy xuất chuỗi hành trình sản phẩm (Chain of Custody) từ rừng trồng hợp pháp.",
          "Thân sản phẩm và bao bì hộp giấy không chứa nhựa PP/PS nguyên sinh.",
          "Quy trình xử lý nhiệt chống mốc an toàn, không phủ keo nhựa."
        ],
        validUntil: "08/2028"
      },
      evidence: {
        classification: "Chứng chỉ FSC Chain of Custody từ nhà cung cấp",
        docTitle: "Chứng chỉ FSC® & Hồ sơ kiểm tra bao bì không nhựa",
        auditNote: "Đã đối chiếu mã chuỗi hành trình FSC và xác minh quy cách đóng gói bằng hộp giấy kraft."
      },
      howVerified: "Tổ chức đánh giá được FSC công nhận kiểm toán định kỳ hàng năm nguồn nguyên liệu và xưởng sản xuất."
    },

    food_grade_inert: {
      id: "food_grade_inert",
      greenTag: "plastic-free",
      type: "certification",
      typeLabel: "Chứng nhận độc lập",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "material",
      title: "Inox 304 / Thủy tinh An toàn",
      emblem: { code: "QCVN", sub: "12-3", tone: "material" },
      summary: "Đạt quy chuẩn QCVN 12 về dụng cụ tiếp xúc thực phẩm, hoàn toàn không chứa BPA hay nhựa tiếp xúc đồ uống nóng.",
      scheme: {
        org: "Quatest / Bộ Y tế · QCVN 12",
        standardCode: "QCVN 12-3 & 12-4 / BYT",
        name: "Quy chuẩn kỹ thuật an toàn vật liệu kim loại & thủy tinh tiếp xúc thực phẩm",
        definition: "Kiểm định hàm lượng kim loại nặng và độ trơ hóa học của inox 304 (SUS304) hoặc thủy tinh borosilicate khi tiếp xúc với nước nóng, axit nhẹ và đồ uống hàng ngày.",
        criteria: [
          "100% phần thân chứa/tiếp xúc đồ uống bằng Inox 304 hoặc thủy tinh chịu nhiệt.",
          "Không thôi nhiễm BPA, Phthalate hay hạt vi nhựa khi đựng nước nóng.",
          "Đạt giới hạn an toàn về chì, cadimi và niken theo QCVN 12."
        ],
        validUntil: "10/2027"
      },
      evidence: {
        classification: "Phiếu kết quả thử nghiệm hợp quy Quatest",
        docTitle: "Báo cáo thử nghiệm vật liệu Inox 304 / Borosilicate QCVN 12",
        auditNote: "Đã xác nhận kết quả đo thành phần hợp kim/thủy tinh và kiểm nghiệm thôi nhiễm ở nhiệt độ cao."
      },
      howVerified: "Trung tâm Kỹ thuật Tiêu chuẩn Đo lường Chất lượng (Quatest) kiểm nghiệm mẫu thực tế từ nhà sản xuất."
    },

    gots_cotton_zero_plastic: {
      id: "gots_cotton_zero_plastic",
      greenTag: "plastic-free",
      type: "certification",
      typeLabel: "Chứng nhận độc lập",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "material",
      title: "Cotton Tự Nhiên · 0% Polyester",
      emblem: { code: "GOTS", sub: "COTTON", tone: "material" },
      summary: "Sợi bông tự nhiên chuẩn GOTS / OEKO-TEX, không pha sợi polyester hay nylon phát tán vi nhựa khi giặt.",
      scheme: {
        org: "Global Organic Textile Standard (GOTS)",
        standardCode: "GOTS / OEKO-TEX 100",
        name: "Tiêu chuẩn dệt may hữu cơ không sợi tổng hợp",
        definition: "Xác nhận vải dệt từ sợi bông tự nhiên không pha nhựa polyester, thuốc nhuộm không chứa kim loại nặng và quy trình sản xuất thân thiện môi trường.",
        criteria: [
          "Thành phần 100% sợi thực vật (cotton/canvas/linen), không pha sợi nhựa tổng hợp.",
          "Không rụng vi sợi nhựa (microfiber) vào nước thải khi giặt sạch tái sử dụng.",
          "Không sử dụng thuốc tẩy clo và hóa chất hoàn tất formaldehyde."
        ],
        validUntil: "05/2028"
      },
      evidence: {
        classification: "Chứng nhận sợi dệt & phiếu kiểm định thành phần vải",
        docTitle: "Chứng chỉ vải Cotton hữu cơ & Kiểm định không sợi tổng hợp",
        auditNote: "Đã đối chiếu phiếu kiểm tra thành phần 100% cotton và quy cách đóng gói không túi nilon."
      },
      howVerified: "Tổ chức chứng nhận dệt may độc lập kiểm toán nguồn sợi và quy trình dệt nhuộm theo tiêu chuẩn GOTS/OEKO-TEX."
    },

    plastic_free_packaging_claim: {
      id: "plastic_free_packaging_claim",
      greenTag: "plastic-free",
      type: "claim",
      typeLabel: "Cam kết có minh chứng",
      status: "evidenced",
      statusLabel: "Có minh chứng",
      theme: "material",
      title: "Không nhựa & Bao bì giấy 100%",
      emblem: { code: "0%", sub: "PLASTIC", tone: "material" },
      summary: "Sản phẩm và bao bì đóng gói loại bỏ hoàn toàn vỏ chai nhựa, màng co nilon và băng keo nhựa dùng một lần.",
      scheme: {
        org: "Tiêu chuẩn Kiểm duyệt GPSol Plastic-Free",
        standardCode: "GPSOL-PF-01",
        name: "Cam kết sản phẩm & bao bì không nhựa",
        definition: "Áp dụng cho sản phẩm dạng rắn, hộp giấy, sợi tự nhiên hoặc lọ thủy tinh tái nạp giúp loại bỏ hoàn toàn bao bì nhựa dùng một lần từ khâu đóng gói đến giao hàng.",
        criteria: [
          "Cấu tạo sản phẩm không sử dụng nhựa hóa dầu nguyên sinh.",
          "Bao bì chính bằng hộp giấy kraft/giấy tái chế hoặc lọ thủy tinh tái sử dụng.",
          "Gian hàng cam kết đóng gói vận chuyển bằng giấy chèn tổ ong & băng keo giấy."
        ],
        validUntil: "Rà soát mỗi quý"
      },
      evidence: {
        classification: "Hồ sơ công bố quy cách bao bì & ảnh kiểm kho GPSol",
        docTitle: "Biên bản kiểm duyệt vật liệu & quy cách đóng gói không nhựa",
        auditNote: "Gian hàng đã cung cấp ảnh thực tế quy trình đóng gói, hóa đơn nhập bao bì giấy kraft và cam kết không bọc màng co nhựa."
      },
      howVerified: "Gian hàng đối tác nộp hồ sơ bao bì và mẫu thực tế; đội ngũ GPSol thẩm định ngẫu nhiên hàng quý trước khi duy trì thẻ Không nhựa."
    },

    // --- PLANT-BASED (Gốc thực vật) ---
    cosmos_plant_based: {
      id: "cosmos_plant_based",
      greenTag: "plant-based",
      type: "certification",
      typeLabel: "Chứng nhận độc lập",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "botanical",
      title: "Chiết xuất Thực vật Chuẩn Xanh",
      emblem: { code: "ECO", sub: "PLANT", tone: "botanical" },
      summary: "Công thức ≥ 95% thành phần nguồn gốc thực vật (bồ hòn, dừa, thảo mộc, enzyme trái cây), không gốc dầu mỏ.",
      scheme: {
        org: "COSMOS Natural / ECOCERT",
        standardCode: "ISO 16128 · Natural Origin",
        name: "Chứng nhận thành phần nguồn gốc tự nhiên & thực vật",
        definition: "Đánh giá tỷ lệ thành phần có nguồn gốc thực vật theo chuẩn ISO 16128 / COSMOS, loại trừ chất tẩy hóa dầu, hương liệu tổng hợp và silicone khó phân hủy.",
        criteria: [
          "Tối thiểu 95% hoạt chất làm sạch và dưỡng xuất phát từ nguồn thực vật tái tạo.",
          "Không sử dụng chất hoạt động bề mặt gốc dầu mỏ (petrochemical surfactants).",
          "Công khai đầy đủ bảng thành phần INCI minh bạch trên bao bì."
        ],
        validUntil: "07/2027"
      },
      evidence: {
        classification: "Phiếu công bố thành phần & chứng nhận nguồn nguyên liệu thực vật",
        docTitle: "Hồ sơ công bố INCI & Chứng nhận tỷ lệ nguồn gốc tự nhiên ISO 16128",
        auditNote: "Đã rà soát toàn bộ danh mục thành phần, xác nhận chất làm sạch từ saponin bồ hòn, dầu dừa hoặc enzyme lên men tự nhiên."
      },
      howVerified: "Đơn vị chứng nhận kiểm tra nguồn gốc từng nguyên liệu trong công thức và xác minh tỷ lệ tự nhiên theo chuẩn quốc tế."
    },

    biobased_material_claim: {
      id: "biobased_material_claim",
      greenTag: "plant-based",
      type: "claim",
      typeLabel: "Cam kết có minh chứng",
      status: "evidenced",
      statusLabel: "Có minh chứng",
      theme: "botanical",
      title: "Nguyên liệu Sinh học Thực vật",
      emblem: { code: "BIO", sub: "PLANT", tone: "botanical" },
      summary: "Chế tạo từ sinh khối thực vật và phụ phẩm nông nghiệp tái tạo (tinh bột ngô/sắn, xơ mướp, xơ dừa, bã cà phê).",
      scheme: {
        org: "Định chuẩn Sinh khối Thực vật (ASTM D6866)",
        standardCode: "BIO-CONTENT ≥ 75%",
        name: "Minh chứng nguyên liệu gốc thực vật tái tạo",
        definition: "Xác nhận nguồn nguyên liệu chính của sản phẩm đến từ thực vật trồng hoặc phụ phẩm nông nghiệp được thu gom tái chế, giảm phụ thuộc vào nhựa hóa thạch.",
        criteria: [
          "Hàm lượng carbon sinh học từ thực vật chiếm đa số trong cấu tạo sản phẩm.",
          "Ưu tiên tận dụng phụ phẩm nông nghiệp địa phương (xơ dừa, bã cà phê, sắn, mướp).",
          "Có giấy xác nhận vùng nguyên liệu hoặc phiếu kiểm định thành phần từ nhà sản xuất."
        ],
        validUntil: "Rà soát định kỳ 6 tháng"
      },
      evidence: {
        classification: "Hồ sơ truy xuất vùng nguyên liệu & COA nhà sản xuất",
        docTitle: "Giấy chứng nhận phân tích (COA) nguồn nguyên liệu thực vật",
        auditNote: "Nhà cung cấp đã nộp COA vật liệu và chứng từ thu mua nguyên liệu nông nghiệp địa phương."
      },
      howVerified: "Nhà sản xuất cung cấp phiếu phân tích thành phần (COA) và chứng từ nguồn gốc sinh khối để GPSol rà soát minh bạch."
    },

    // --- WATER-SAFE (An toàn nguồn nước) ---
    aquatic_safe_cert: {
      id: "aquatic_safe_cert",
      greenTag: "water-safe",
      type: "certification",
      typeLabel: "Chứng nhận độc lập",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "water",
      title: "An toàn Thủy sinh · 0% SLS/Phosphate",
      emblem: { code: "H₂O", sub: "SAFE", tone: "water" },
      summary: "Không chứa SLS/SLES, photphat hay chất tẩy clo; nước thải sau xả an toàn cho hệ vi sinh và nguồn nước tự nhiên.",
      scheme: {
        org: "Kiểm nghiệm Độc tính Thủy sinh & Nước thải",
        standardCode: "NO-SLS · PHOSPHATE-FREE",
        name: "Chứng nhận công thức thân thiện nguồn nước",
        definition: "Kiểm soát nghiêm ngặt các hoạt chất dễ gây phú dưỡng (tảo nở hoa) hoặc gây độc cho sinh vật thủy sinh trong nước rửa chén, nước giặt và mỹ phẩm tẩy rửa.",
        criteria: [
          "0% Phosphate, 0% SLS/SLES gốc hóa dầu, 0% chất tăng trắng quang học.",
          "Độ pH trung tính cân bằng, không ăn mòn và không gây tích tụ sinh học.",
          "Bọt mịn dễ xả sạch nhanh, giúp giảm 20–30% lượng nước tráng so với sản phẩm thường."
        ],
        validUntil: "09/2027"
      },
      evidence: {
        classification: "Báo cáo kiểm nghiệm thành phần hóa lý từ phòng lab độc lập",
        docTitle: "Kết quả phân tích không chứa SLS/SLES, Photphat & Kim loại nặng",
        auditNote: "Mẫu sản phẩm đạt ngưỡng an toàn pH và không phát hiện photphat, paraben hay chất tẩy clo."
      },
      howVerified: "Phòng thí nghiệm hóa lý độc lập phân tích mẫu nước rửa/xà phòng để xác nhận vắng mặt các hợp chất gây hại hệ thủy sinh."
    },

    microplastic_free_water_claim: {
      id: "microplastic_free_water_claim",
      greenTag: "water-safe",
      type: "claim",
      typeLabel: "Cam kết có minh chứng",
      status: "evidenced",
      statusLabel: "Có minh chứng",
      theme: "water",
      title: "Không phát tán Vi nhựa vào Nước",
      emblem: { code: "0μm", sub: "WATER", tone: "water" },
      summary: "Vật liệu tự nhiên/trơ hoàn toàn không rã hạt vi nhựa xuống cống thoát nước hay thôi nhiễm vào nước uống.",
      scheme: {
        org: "Tiêu chuẩn GPSol Zero-Microplastic",
        standardCode: "GPSOL-MP-00",
        name: "Cam kết bảo vệ nguồn nước khỏi ô nhiễm vi nhựa",
        definition: "Đảm bảo trong suốt quá trình sử dụng, cọ rửa hoặc phân hủy, sản phẩm không tạo ra mảnh vi nhựa (<5mm) đi vào hệ thống nước thải và chuỗi thức ăn thủy sinh.",
        criteria: [
          "Không sử dụng mút xốp polyurethane, lưới nhựa PE hay hạt tẩy tế bào chết microbeads.",
          "Vật liệu trơ (thủy tinh) hoặc xơ thực vật 100% không tạo tồn dư polymer trong nước.",
          "Không chứa chất tạo màu công nghiệp dễ phai ra nguồn nước."
        ],
        validUntil: "Rà soát mỗi 6 tháng"
      },
      evidence: {
        classification: "Hồ sơ kỹ thuật vật liệu & cam kết không vi nhựa từ NSX",
        docTitle: "Báo cáo cấu trúc vật liệu không phát sinh vi nhựa khi sử dụng",
        auditNote: "Đã đối chiếu kết cấu sợi thực vật/thủy tinh và xác nhận không có lớp phủ tổng hợp bong tróc trong nước."
      },
      howVerified: "Nhà sản xuất nộp hồ sơ vật liệu và kết quả thử nghiệm ngâm rửa; GPSol thẩm tra trước khi gắn thẻ An toàn nguồn nước."
    },

    // --- DURABLE (Dùng 5+ năm) ---
    durability_5y_cert: {
      id: "durability_5y_cert",
      greenTag: "durable",
      type: "certification",
      typeLabel: "Chứng nhận độc lập",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "durability",
      title: "Kiểm nghiệm Độ bền 5+ Năm",
      emblem: { code: "5Y+", sub: "TESTED", tone: "durability" },
      summary: "Vật liệu chịu lực, chống gỉ sét và sốc nhiệt, đạt kiểm nghiệm trên 1.500 chu kỳ sử dụng tương đương hơn 5 năm.",
      scheme: {
        org: "Kiểm định Cơ lý & Chống ăn mòn (ISO 9227)",
        standardCode: "LIFE-CYCLE ≥ 5 YEARS",
        name: "Chứng nhận tuổi thọ cao & tái sử dụng lâu dài",
        definition: "Đánh giá độ bền cơ học, khả năng chống ăn mòn và duy trì tính năng giữ nhiệt/chứa đựng qua hàng nghìn chu kỳ sử dụng nhằm thay thế tối đa đồ nhựa dùng một lần.",
        criteria: [
          "Thử nghiệm chống ăn mòn & oxy hóa đạt chuẩn cho inox 304 / thủy tinh borosilicate.",
          "Duy trì độ bền kết cấu tối thiểu 1.500 lần rửa và sử dụng hàng ngày.",
          "Có chính sách bảo hành linh kiện/nắp tối thiểu 12 tháng từ gian hàng."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Báo cáo thử nghiệm độ bền vật liệu & chính sách bảo hành",
        docTitle: "Kết quả thử nghiệm chống ăn mòn & tuổi thọ 1.500+ chu kỳ",
        auditNote: "Xác nhận độ dày vật liệu đạt chuẩn tái sử dụng dài hạn kèm chính sách hỗ trợ phụ kiện thay thế."
      },
      howVerified: "Đơn vị kiểm định cơ lý thực hiện thử nghiệm ăn mòn, chịu nhiệt và chu kỳ sử dụng trước khi cấp báo cáo chất lượng."
    },

    reusable_durability_claim: {
      id: "reusable_durability_claim",
      greenTag: "durable",
      type: "claim",
      typeLabel: "Cam kết có minh chứng",
      status: "evidenced",
      statusLabel: "Có minh chứng",
      theme: "durability",
      title: "Tái sử dụng Bền bỉ 5+ Năm",
      emblem: { code: "1000×", sub: "REUSE", tone: "durability" },
      summary: "Thiết kế chịu tải và hoàn thiện chắc chắn cho hàng trăm đến 1.000 chu kỳ giặt, sấy hoặc mang đi hàng ngày.",
      scheme: {
        org: "Tiêu chuẩn Độ bền Thực tế GPSol",
        standardCode: "GPSOL-DUR-05",
        name: "Minh chứng độ bền tái sử dụng dài hạn",
        definition: "Thay vì sản phẩm thay thế dễ hư hỏng phải mua lại nhiều lần, sản phẩm đạt thẻ Dùng 5+ năm phải chứng minh khả năng chịu lực/chịu giặt cao và có hướng dẫn bảo quản rõ ràng.",
        criteria: [
          "Định lượng vải dày (canvas 12oz), gỗ cứng phủ dầu thực vật hoặc len cừu tự nhiên nguyên khối.",
          "Thử nghiệm tải trọng thực tế hoặc chu kỳ giặt/sấy ≥ 500–1.000 lần không sờn rách.",
          "Giúp thay thế hàng trăm đến hàng nghìn sản phẩm nhựa dùng một lần trong vòng đời."
        ],
        validUntil: "Đánh giá định kỳ qua phản hồi người dùng"
      },
      evidence: {
        classification: "Thông số kỹ thuật NSX & kiểm tra mẫu thực tế tại GPSol",
        docTitle: "Hồ sơ thông số độ bền & hướng dẫn bảo quản 5+ năm",
        auditNote: "GPSol đã đối chiếu thông số định lượng vật liệu, đường may/hoàn thiện và tỷ lệ đánh giá độ bền từ khách mua."
      },
      howVerified: "Nhà cung cấp nộp thông số kiểm tra tải trọng/chu kỳ sử dụng và GPSol theo dõi định kỳ tỷ lệ đổi trả lỗi vật liệu."
    },

    // --- FAIR-PRICE (Giá tương đương đồ thường) ---
    gpsol_fair_price_audit: {
      id: "gpsol_fair_price_audit",
      greenTag: "fair-price",
      type: "claim",
      typeLabel: "Cam kết có minh chứng",
      status: "evidenced",
      statusLabel: "Có minh chứng",
      theme: "fairness",
      title: "Đối chiếu Giá Minh bạch GPSol",
      emblem: { code: "≈₫", sub: "FAIR", tone: "fairness" },
      summary: "Giá bán được GPSol đối chiếu trực tiếp với sản phẩm phổ thông cùng quy cách, chênh lệch thấp hoặc ngang bằng.",
      scheme: {
        org: "Hệ thống Đối chiếu Giá GPSol",
        standardCode: "GPSOL-PRICE-BENCHMARK",
        name: "Chính sách thẻ Giá tương đương đồ thường",
        definition: "Để sống xanh không trở thành rào cản tài chính, GPSol chỉ gắn thẻ Giá tương đương khi giá bán của sản phẩm xanh ngang bằng hoặc chỉ chênh tối đa ~15% so với sản phẩm truyền thống cùng dung tích/số lượng.",
        criteria: [
          "So sánh trên cùng đơn vị sử dụng (cùng số túi, dung tích ml, số chiếc hoặc vòng đời dùng).",
          "Mức chênh lệch giá bán thực tế nằm trong ngưỡng công bằng ≤ 15% so với giá tham chiếu thị trường.",
          "Cập nhật và rà soát lại giá tham chiếu định kỳ mỗi tháng."
        ],
        validUntil: "Cập nhật hàng tháng"
      },
      evidence: {
        classification: "Dữ liệu đối chiếu giá thị trường của GPSol",
        docTitle: "Bảng so sánh giá bán xanh vs. sản phẩm phổ thông cùng loại",
        auditNote: "Giá tham chiếu được tổng hợp từ trung bình giá các sản phẩm nhựa/phổ thông bán chạy cùng quy cách."
      },
      howVerified: "Hệ thống GPSol tự động đối chiếu giá niêm yết của gian hàng với giỏ sản phẩm phổ thông tham chiếu và hiển thị công khai mức chênh lệch."
    }
  };

  // Chọn đúng mã cert/claim phù hợp nhất cho từng green-tag dựa trên dòng sản phẩm
  function resolveClaimId(product, filterKey) {
    const primaryCat = typeof getPrimaryCategory === "function"
      ? getPrimaryCategory(product)
      : (Array.isArray(product.category) ? product.category[1] : product.category);
    const text = `${product.name || ""} ${product.ecoReason || ""}`.toLowerCase();

    switch (filterKey) {
      case "biodegradable":
        if (primaryCat === "trash-bag") return "ok_compost_industrial";
        if (primaryCat === "food-box") return "compostable_bagasse";
        if (primaryCat === "dish-soap" || primaryCat === "laundry-sheet") return "oecd_301b_biodeg";
        return "ok_compost_home";

      case "plastic-free":
        if (primaryCat === "toothbrush" || (primaryCat === "wooden-cutlery" && !text.includes("cà phê"))) {
          return "fsc_plastic_free";
        }
        if (primaryCat === "straw" || primaryCat === "water-bottle") {
          return "food_grade_inert";
        }
        if (primaryCat === "shopping-bag" || (primaryCat === "beeswax-wrap" && text.includes("cotton"))) {
          return "gots_cotton_zero_plastic";
        }
        return "plastic_free_packaging_claim";

      case "plant-based":
        if (
          primaryCat === "dish-soap" ||
          primaryCat === "laundry-sheet" ||
          primaryCat === "solid-cosmetic" ||
          primaryCat === "micellar-water" ||
          primaryCat === "face-wash" ||
          primaryCat === "sunscreen" ||
          primaryCat === "face-mask"
        ) {
          return "cosmos_plant_based";
        }
        return "biobased_material_claim";

      case "water-safe":
        if (
          primaryCat === "dish-soap" ||
          primaryCat === "laundry-sheet" ||
          primaryCat === "solid-cosmetic" ||
          primaryCat === "micellar-water" ||
          primaryCat === "face-wash" ||
          primaryCat === "sunscreen" ||
          primaryCat === "face-mask"
        ) {
          return "aquatic_safe_cert";
        }
        return "microplastic_free_water_claim";

      case "durable":
        if (primaryCat === "straw" || primaryCat === "water-bottle") {
          return "durability_5y_cert";
        }
        return "reusable_durability_claim";

      case "fair-price":
        return "gpsol_fair_price_audit";

      default:
        return null;
    }
  }

  function formatMoney(num) {
    return Number(num || 0).toLocaleString("vi-VN") + " đ";
  }

  // Tạo mã hồ sơ tham chiếu sạch (tránh ký tự đặc biệt như ≈, ₫, μ, %)
  function buildRefCode(product, base) {
    const rawCode = `${base.emblem.code || ""}`
      .replace(/₂/g, "2")
      .replace(/[^A-Za-z0-9]/g, "");
    const rawSub = `${base.emblem.sub || ""}`.replace(/[^A-Za-z0-9]/g, "");
    const suffix = (rawCode.length >= 2 ? rawCode : (rawSub || base.greenTag.replace(/[^A-Za-z0-9]/g, ""))).toUpperCase();
    return `GPSOL-${String(product.id || "SP").toUpperCase()}-${suffix}`;
  }

  // Tạo phát biểu & thông số cụ thể gắn với từng sản phẩm (giống phần UGC của Provenance)
  function buildProductSpecifics(product, base) {
    const tagLabel = (typeof FILTER_LABELS !== "undefined" && FILTER_LABELS[base.greenTag]) || base.greenTag;
    const refCode = buildRefCode(product, base);

    if (base.greenTag === "fair-price") {
      const diff = product.price - product.conventionalPrice;
      const pct = product.conventionalPrice > 0
        ? Math.round((diff / product.conventionalPrice) * 100)
        : 0;
      const diffLabel = diff <= 0
        ? (diff === 0 ? "bằng đúng giá đồ thường" : `thấp hơn ${formatMoney(Math.abs(diff))} (${Math.abs(pct)}%) so với đồ thường`)
        : `chỉ cao hơn ${formatMoney(diff)} (+${pct}%) so với đồ thường`;

      return {
        refCode,
        tagLabel,
        statement: `Sản phẩm có giá ${formatMoney(product.price)}, ${diffLabel} (giá tham chiếu đồ phổ thông: ${formatMoney(product.conventionalPrice)}).`,
        initiatives: [
          `Giá niêm yết tại ${product.storeName}: ${formatMoney(product.price)} (${product.note || "ưu đãi minh bạch"}).`,
          `Giá tham chiếu sản phẩm thông thường cùng quy cách: ${formatMoney(product.conventionalPrice)}.`,
          `Tiết kiệm khoảng ${product.plasticSavedGrams}g rác thải nhựa mà không phát sinh chênh lệch chi phí đáng kể.`
        ],
        metrics: [
          { label: "Giá sản phẩm xanh", value: formatMoney(product.price) },
          { label: "Giá đồ thường tham chiếu", value: formatMoney(product.conventionalPrice) },
          { label: "Chênh lệch thực tế", value: diff <= 0 ? (diff === 0 ? "0 đ (Ngang giá)" : `-${formatMoney(Math.abs(diff))}`) : `+${formatMoney(diff)} (+${pct}%)` },
          { label: "Nhựa giảm được", value: `−${product.plasticSavedGrams} g` }
        ]
      };
    }

    const extraBulletByTag = {
      biodegradable: `Ước tính thay thế và tránh thải ra môi trường khoảng ${product.plasticSavedGrams}g nhựa khó phân hủy.`,
      "plastic-free": `Giúp người dùng cắt giảm khoảng ${product.plasticSavedGrams}g rác thải nhựa ngay từ mỗi lần mua.`,
      "plant-based": `Sử dụng nguồn nguyên liệu thực vật tái tạo, đồng thời giảm ${product.plasticSavedGrams}g bao bì/vật liệu nhựa hóa dầu.`,
      "water-safe": `Hạn chế hóa chất tồn dư và vi nhựa trôi ra hệ thống nước thải sinh hoạt, giảm ${product.plasticSavedGrams}g nhựa thải.`,
      durable: `Vòng đời sử dụng dài hạn giúp thay thế tương đương ${product.plasticSavedGrams}g nhựa dùng một lần tích lũy.`
    };

    return {
      refCode,
      tagLabel,
      statement: `${product.ecoReason}`,
      initiatives: [
        extraBulletByTag[base.greenTag] || `Giảm khoảng ${product.plasticSavedGrams}g nhựa tiêu thụ.`,
        `Phân phối & xác nhận nguồn hàng bởi ${product.storeName}${product.note ? ` (${product.note})` : ""}.`,
        `Đáp ứng đầy đủ tiêu chí để gắn thẻ xanh "${tagLabel}" trên hệ thống GPSol.`
      ],
      metrics: [
        { label: "Thẻ xanh được chứng minh", value: tagLabel },
        { label: "Trạng thái thẩm định", value: base.statusLabel },
        { label: "Mã hồ sơ tham chiếu", value: refCode },
        { label: "Hiệu lực / Rà soát", value: base.scheme.validUntil }
      ]
    };
  }

  // Trả về danh sách đầy đủ các chứng nhận & cam kết làm chứng cho mọi green-tag của sản phẩm
  function getForProduct(product) {
    if (!product) return [];

    // Hỗ trợ mở rộng: nếu sản phẩm có mảng product.claims riêng trong dữ liệu thì ưu tiên dùng
    const rawIds = Array.isArray(product.claims) && product.claims.length
      ? product.claims
      : (Array.isArray(product.filters) ? product.filters.map((f) => resolveClaimId(product, f)) : []);

    const seen = new Set();
    const result = [];

    rawIds.forEach((id) => {
      if (!id || seen.has(id) || !CATALOG[id]) return;
      seen.add(id);
      const base = CATALOG[id];
      const theme = THEMES[base.theme] || THEMES.compost;
      const specifics = buildProductSpecifics(product, base);

      result.push({
        ...base,
        themeObj: theme,
        bannerSvg: bannerSvg(base.theme),
        emblemHtml: emblemHtml(base.emblem),
        ...specifics
      });
    });

    return result;
  }

  function getById(product, claimId) {
    return getForProduct(product).find((c) => c.id === claimId) || null;
  }

  return {
    THEMES,
    CATALOG,
    getForProduct,
    getById,
    bannerSvg,
    emblemHtml
  };
})();

if (typeof module !== "undefined") module.exports = { GreenClaims };
