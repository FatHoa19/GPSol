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
      title: "TUV OK Compost INDUSTRIAL",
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
      howVerified: "Tổ chức chứng nhận độc lập (TÜV AUSTRIA / phòng thử nghiệm đạt chuẩn ISO 17025) kiểm nghiệm trực tiếp vật liệu; GPSol đối chiếu mã chứng nhận theo từng lô sản phẩm.",
      officialLinks: [{ label: "TÜV Austria · OK Compost", url: "https://en.tuv.at/ok-compost-home-en/" }]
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
      howVerified: "Phòng thử nghiệm độc lập đánh giá cả khả năng phân hủy sinh học lẫn độ an toàn khi đựng thực phẩm nóng.",
      officialLinks: [{ label: "BPI Compostable", url: "https://bpiworld.org/certification" }]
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
      title: "TUV OK Compost HOME",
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
      howVerified: "Tổ chức kiểm định vật liệu xác nhận thành phần 100% hữu cơ tự nhiên và không có lớp phủ polymer tổng hợp.",
      officialLinks: [{ label: "TÜV Austria · OK Compost HOME", url: "https://en.tuv.at/ok-compost-home-en/" }]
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
      title: "FSC® (Nguồn rừng bền vững)",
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
      howVerified: "Tổ chức đánh giá được FSC công nhận kiểm toán định kỳ hàng năm nguồn nguyên liệu và xưởng sản xuất.",
      officialLinks: [{ label: "FSC Standards", url: "https://fsc.org/en/standards" }]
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
      howVerified: "Trung tâm Kỹ thuật Tiêu chuẩn Đo lường Chất lượng (Quatest) kiểm nghiệm mẫu thực tế từ nhà sản xuất.",
      officialLinks: [{ label: "SGS Food Contact Materials", url: "https://www.sgs.com/en-vn/service-groups/food-contact-materials" }]
    },

    gots_cotton_zero_plastic: {
      id: "gots_cotton_zero_plastic",
      greenTag: "plastic-free",
      type: "certification",
      typeLabel: "Chứng nhận độc lập",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "material",
      title: "GOTS / OEKO-TEX Standard 100",
      emblem: { code: "GOTS", sub: "OEKO", tone: "material" },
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
      howVerified: "Tổ chức chứng nhận dệt may độc lập kiểm toán nguồn sợi và quy trình dệt nhuộm theo tiêu chuẩn GOTS/OEKO-TEX.",
      officialLinks: [
        { label: "GOTS Standard", url: "https://global-standards.org/our-standards/gots" },
        { label: "OEKO-TEX Standard 100", url: "https://www.oeko-tex.com/en/our-standards/oeko-tex-standard-100/" }
      ]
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
      howVerified: "Đơn vị chứng nhận kiểm tra nguồn gốc từng nguyên liệu trong công thức và xác minh tỷ lệ tự nhiên theo chuẩn quốc tế.",
      officialLinks: [{ label: "Ecocert · COSMOS", url: "https://www.ecocert.com/en/certification-detail/natural-and-organic-cosmetics-cosmos" }]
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
    },

    // --- CHỨNG NHẬN QUỐC TẾ TỪ DANH MỤC MỸ PHẨM XANH & GIA DỤNG HỮU CƠ ---
    peta_vegan: {
      id: "peta_vegan",
      greenTag: "plant-based",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "botanical",
      title: "PETA Cruelty-Free & Vegan",
      emblem: { code: "PETA", sub: "VEGAN", tone: "botanical" },
      summary: "Không thử nghiệm trên động vật và 100% không chứa thành phần có nguồn gốc động vật theo chuẩn PETA.",
      scheme: {
        org: "PETA (Hoa Kỳ / Quốc tế)",
        standardCode: "PETA Beauty Without Bunnies",
        name: "Chứng nhận thuần chay & không thử nghiệm trên động vật",
        definition: "Chương trình Beauty Without Bunnies của PETA xác nhận sản phẩm và toàn bộ chuỗi cung ứng nguyên liệu không thử nghiệm trên động vật và hoàn toàn thuần chay.",
        criteria: [
          "100% không thử nghiệm trên động vật ở mọi công đoạn nguyên liệu lẫn thành phẩm.",
          "Không sử dụng sáp ong, mỡ cừu, collagen động vật hay chiết xuất có nguồn gốc động vật.",
          "Minh bạch hồ sơ nhà cung cấp nguyên liệu thực vật."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Chứng nhận quốc tế PETA Cruelty-Free & Vegan",
        docTitle: "Hồ sơ công bố thuần chay & xác nhận không thử nghiệm động vật",
        auditNote: "Đã đối chiếu chứng nhận PETA và bảng thành phần thuần thực vật."
      },
      howVerified: "PETA thẩm định cam kết của nhãn hàng và toàn bộ nhà cung cấp nguyên liệu trước khi cấp quyền sử dụng biểu trưng.",
      officialLinks: [{ label: "PETA Cruelty-Free & Vegan", url: "https://crueltyfree.peta.org/" }]
    },

    vegan_society: {
      id: "vegan_society",
      greenTag: "plant-based",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "botanical",
      title: "The Vegan Society",
      emblem: { code: "VEGAN", sub: "UK", tone: "botanical" },
      summary: "Chứng nhận sản phẩm thuần chay chuẩn quốc tế nghiêm ngặt từ The Vegan Society (Anh).",
      scheme: {
        org: "The Vegan Society (Vương quốc Anh)",
        standardCode: "Vegan Trademark",
        name: "Tiêu chuẩn sản phẩm thuần chay The Vegan Society",
        definition: "Một trong những chứng nhận thuần chay lâu đời và khắt khe nhất thế giới, kiểm tra cả nguyên liệu, chất trợ gia công và nguy cơ nhiễm chéo trong dây chuyền.",
        criteria: [
          "Không chứa bất kỳ thành phần hoặc phụ phẩm nào từ động vật.",
          "Không thử nghiệm trên động vật do hãng hoặc bên thứ ba thực hiện.",
          "Kiểm soát dây chuyền sản xuất tránh nhiễm chéo thành phần động vật."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Nhãn hiệu chứng nhận The Vegan Society",
        docTitle: "Chứng nhận Vegan Trademark & bảng thành phần INCI",
        auditNote: "Đã xác nhận công thức thuần chay hoàn toàn và tiêu chuẩn an toàn da."
      },
      howVerified: "Đội ngũ thẩm định The Vegan Society kiểm tra chi tiết từng nguyên liệu đầu vào cho từng SKU đăng ký.",
      officialLinks: [{ label: "The Vegan Society Trademark", url: "https://www.vegansociety.com/trademark" }]
    },

    leaping_bunny: {
      id: "leaping_bunny",
      greenTag: "plant-based",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "botanical",
      title: "Leaping Bunny",
      emblem: { code: "CFI", sub: "CRUELTY-FREE", tone: "botanical" },
      summary: "Tiêu chuẩn vàng toàn cầu về không thử nghiệm trên động vật do Cruelty Free International quản lý.",
      scheme: {
        org: "Cruelty Free International (Quốc tế)",
        standardCode: "Leaping Bunny Standard",
        name: "Chứng nhận không thử nghiệm trên động vật Leaping Bunny",
        definition: "Leaping Bunny yêu cầu doanh nghiệp thiết lập hệ thống giám sát nhà cung cấp liên tục và chấp nhận kiểm toán độc lập định kỳ.",
        criteria: [
          "Áp dụng ngày chốt cố định (Fixed Cut-off Date) cấm hoàn toàn thử nghiệm động vật.",
          "Giám sát định kỳ toàn bộ nhà cung cấp nguyên liệu theo chuỗi.",
          "Chấp nhận kiểm toán độc lập xác minh tuân thủ."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Tiêu chuẩn quốc tế Leaping Bunny",
        docTitle: "Hồ sơ tuân thủ không thử nghiệm động vật Cruelty Free International",
        auditNote: "Áp dụng theo tiêu chuẩn ngành mỹ phẩm nhân đạo quốc tế."
      },
      howVerified: "Cruelty Free International thẩm định và kiểm toán độc lập chuỗi cung ứng nguyên liệu.",
      officialLinks: [{ label: "Leaping Bunny Official", url: "https://www.leapingbunny.org/" }]
    },

    cosmos_organic: {
      id: "cosmos_organic",
      greenTag: "plant-based",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "botanical",
      title: "COSMOS Organic",
      emblem: { code: "COSMOS", sub: "ORGANIC", tone: "botanical" },
      summary: "Mỹ phẩm hữu cơ đạt tỷ lệ nguyên liệu nông nghiệp hữu cơ quy định theo tiêu chuẩn châu Âu COSMOS.",
      scheme: {
        org: "COSMOS-standard (Châu Âu)",
        standardCode: "COSMOS-ORGANIC",
        name: "Chứng nhận mỹ phẩm hữu cơ COSMOS Organic",
        definition: "Tiêu chuẩn thống nhất châu Âu do Ecocert, BDIH, Soil Association, Cosmebio và ICEA xây dựng cho mỹ phẩm hữu cơ.",
        criteria: [
          "Tối thiểu 95% nguyên liệu thực vật chế biến vật lý là hữu cơ.",
          "Không chứa paraben, phenoxyethanol, hương liệu tổng hợp hay vi nhựa.",
          "Bao bì hướng tới tối giản, tái chế hoặc tái nạp."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Tiêu chuẩn hữu cơ châu Âu COSMOS Organic",
        docTitle: "Hồ sơ thành phần hữu cơ & quy trình sản xuất xanh COSMOS",
        auditNote: "Đáp ứng tiêu chuẩn minh bạch thành phần hữu cơ và quy trình chế biến sạch."
      },
      howVerified: "Tổ chức chứng nhận được COSMOS ủy quyền (như Ecocert) kiểm tra định kỳ hằng năm.",
      officialLinks: [{ label: "Ecocert · COSMOS Organic", url: "https://www.ecocert.com/en/certification-detail/natural-and-organic-cosmetics-cosmos" }]
    },

    cosmos_natural: {
      id: "cosmos_natural",
      greenTag: "plant-based",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "botanical",
      title: "COSMOS Natural",
      emblem: { code: "COSMOS", sub: "NATURAL", tone: "botanical" },
      summary: "Mỹ phẩm nguồn gốc tự nhiên, quy trình chế biến xanh và bao bì thân thiện môi trường chuẩn COSMOS.",
      scheme: {
        org: "COSMOS-standard (Châu Âu)",
        standardCode: "COSMOS-NATURAL",
        name: "Chứng nhận mỹ phẩm tự nhiên COSMOS Natural",
        definition: "Đảm bảo nguyên liệu có nguồn gốc tự nhiên, cấm các hóa chất hóa dầu gây hại và yêu cầu bao bì thân thiện môi trường.",
        criteria: [
          "Thành phần nguồn gốc tự nhiên chiếm tỷ lệ chủ đạo theo quy chuẩn COSMOS.",
          "Quy trình chiết xuất xanh, hạn chế phát thải và nước thải độc hại.",
          "Không chứa thành phần GMO hay chất bảo quản tổng hợp bị cấm."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Tiêu chuẩn mỹ phẩm tự nhiên châu Âu COSMOS Natural",
        docTitle: "Hồ sơ tỷ lệ nguồn gốc tự nhiên & đánh giá bao bì COSMOS",
        auditNote: "Đối chiếu bảng thành phần nguồn gốc thực vật và tiêu chuẩn bao bì giảm nhựa."
      },
      howVerified: "Đơn vị chứng nhận quốc tế kiểm tra công thức, quy trình sản xuất và bao bì.",
      officialLinks: [{ label: "Ecocert · COSMOS Natural", url: "https://www.ecocert.com/en/certification-detail/natural-and-organic-cosmetics-cosmos" }]
    },

    ewg_verified: {
      id: "ewg_verified",
      greenTag: "water-safe",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "water",
      title: "EWG Verified",
      emblem: { code: "EWG", sub: "SAFE", tone: "water" },
      summary: "Đáp ứng tiêu chuẩn minh bạch thành phần và an toàn sức khỏe nghiêm ngặt của Environmental Working Group (Mỹ).",
      scheme: {
        org: "Environmental Working Group (Hoa Kỳ)",
        standardCode: "EWG VERIFIED™",
        name: "Chứng nhận minh bạch thành phần & an toàn sức khỏe EWG",
        definition: "EWG đánh giá độc tính từng thành phần mỹ phẩm dựa trên cơ sở dữ liệu Skin Deep, loại bỏ hoàn toàn các chất gây lo ngại cho sức khỏe và môi trường.",
        criteria: [
          "Không chứa thành phần nằm trong danh sách cấm hoặc hạn chế của EWG.",
          "Công khai đầy đủ 100% thành phần kể cả hương liệu tự nhiên.",
          "Tuân thủ thực hành sản xuất tốt (GMP) đảm bảo độ tinh khiết."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Tiêu chuẩn an toàn thành phần EWG Verified",
        docTitle: "Báo cáo rà soát bảng thành phần INCI theo thang EWG",
        auditNote: "Không chứa các chất gây kích ứng mạnh hay hóa chất bền vững trong nguồn nước."
      },
      howVerified: "Đội ngũ nhà khoa học độc chất học EWG thẩm định đầy đủ bảng thành phần và quy trình sản xuất.",
      officialLinks: [{ label: "EWG Verified", url: "https://www.ewg.org/ewgverified/" }]
    },

    reef_friendly_sunscreen: {
      id: "reef_friendly_sunscreen",
      greenTag: "water-safe",
      type: "certification",
      typeLabel: "Tiêu chuẩn quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "water",
      title: "Reef-Friendly / Ocean-Safe",
      emblem: { code: "REEF", sub: "SAFE", tone: "water" },
      summary: "Không chứa màng lọc hóa học gây hại rạn san hô (oxybenzone, octinoxate), an toàn cho hệ sinh thái biển.",
      scheme: {
        org: "Tiêu chuẩn ngành kem chống nắng thân thiện biển",
        standardCode: "REEF-SAFE · OCEAN-SAFE",
        name: "Tiêu chuẩn chống nắng an toàn cho rạn san hô & nguồn nước",
        definition: "Loại trừ các bộ lọc UV hóa học như oxybenzone và octinoxate vốn gây tẩy trắng rạn san hô và ô nhiễm hệ thủy sinh.",
        criteria: [
          "0% Oxybenzone và 0% Octinoxate trong công thức chống nắng.",
          "Bảo vệ phổ rộng SPF 50+ PA++++ với công thức thuần chay dịu nhẹ.",
          "Giảm thiểu tồn dư hóa học trôi ra nguồn nước sinh hoạt và biển."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Tiêu chuẩn công thức chống nắng thân thiện hệ thủy sinh",
        docTitle: "Bảng thành phần màng lọc UV thân thiện môi trường nước",
        auditNote: "Đã kiểm tra danh mục màng lọc chống nắng không chứa chất gây hại san hô."
      },
      howVerified: "Đối chiếu công thức màng lọc UV công bố với danh mục hạn chế Reef-Safe quốc tế."
    },

    ecocert_ecodetergent: {
      id: "ecocert_ecodetergent",
      greenTag: "plant-based",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "botanical",
      title: "Ecocert (Ecodetergent)",
      emblem: { code: "ECO", sub: "CERT", tone: "botanical" },
      summary: "Chứng nhận chất tẩy rửa sinh học & hóa phẩm gia dụng gốc thực vật do Ecocert (Pháp) cấp.",
      scheme: {
        org: "Ecocert (Pháp)",
        standardCode: "ECOCERT Ecodetergent",
        name: "Chứng nhận chất tẩy rửa sinh học thân thiện môi trường",
        definition: "Ecocert Ecodetergent yêu cầu sản phẩm tẩy rửa sử dụng nguyên liệu có nguồn gốc tự nhiên, dễ phân hủy sinh học và bảo vệ nguồn nước.",
        criteria: [
          "Ưu tiên tối đa nguyên liệu nguồn gốc thực vật tái tạo (bồ hòn, enzyme, tinh dầu).",
          "Chất hoạt động bề mặt dễ phân hủy sinh học, giảm độc tính thủy sinh.",
          "Quy trình sản xuất và bao bì được kiểm soát tác động môi trường."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Chứng nhận Ecocert Ecodetergent",
        docTitle: "Hồ sơ chứng nhận thành phần tẩy rửa sinh học Ecocert",
        auditNote: "Đã đối chiếu công thức gốc thực vật không chứa hóa chất tẩy rửa gốc dầu mỏ mạnh."
      },
      howVerified: "Tổ chức chứng nhận độc lập Ecocert kiểm toán nguồn nguyên liệu và nhà máy sản xuất định kỳ.",
      officialLinks: [{ label: "Ecocert · Ecodetergent", url: "https://www.ecocert.com/en/certification-detail/ecological-household-products-natdet" }]
    },

    epa_safer_choice: {
      id: "epa_safer_choice",
      greenTag: "water-safe",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "water",
      title: "EPA Safer Choice",
      emblem: { code: "EPA", sub: "SAFER", tone: "water" },
      summary: "Tiêu chuẩn hóa phẩm làm sạch an toàn cho sức khỏe gia đình & môi trường của EPA (Hoa Kỳ).",
      scheme: {
        org: "Cơ quan Bảo vệ Môi trường Hoa Kỳ (EPA)",
        standardCode: "EPA Safer Choice",
        name: "Nhãn hóa phẩm làm sạch an toàn EPA Safer Choice",
        definition: "Đánh giá từng thành phần hóa học theo tiêu chí an toàn cho con người và hệ thủy sinh mà vẫn đảm bảo hiệu quả làm sạch.",
        criteria: [
          "Mọi thành phần phải đạt ngưỡng an toàn độc tính cho người và sinh vật nước.",
          "Không sử dụng chất tẩy clo gắt hay dung môi bay hơi gây hại hô hấp.",
          "Bao bì và pH sản phẩm an toàn trong sử dụng gia đình hằng ngày."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Tiêu chuẩn hóa phẩm an toàn EPA Safer Choice",
        docTitle: "Hồ sơ đánh giá an toàn thành phần tẩy rửa gia dụng",
        auditNote: "Đối chiếu tiêu chí an toàn cho sức khỏe gia đình và nguồn nước thải."
      },
      howVerified: "Chuyên gia EPA thẩm định toàn bộ thành phần hóa học và hiệu quả làm sạch thực tế.",
      officialLinks: [{ label: "EPA Safer Choice", url: "https://www.epa.gov/saferchoice" }]
    },

    usda_biobased: {
      id: "usda_biobased",
      greenTag: "plant-based",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "botanical",
      title: "USDA BioBased",
      emblem: { code: "USDA", sub: "BIO", tone: "botanical" },
      summary: "Xác nhận hàm lượng nguyên liệu sinh học thực vật tái tạo thay thế hóa dầu theo chuẩn USDA (Mỹ).",
      scheme: {
        org: "Bộ Nông nghiệp Hoa Kỳ (USDA)",
        standardCode: "USDA Certified Biobased",
        name: "Chứng nhận sản phẩm gốc sinh học USDA BioBased",
        definition: "Đo lường chính xác tỷ lệ carbon sinh học có nguồn gốc từ thực vật nông nghiệp thay vì dầu mỏ thông qua phương pháp thử nghiệm ASTM D6866.",
        criteria: [
          "Đạt tỷ lệ tối thiểu hàm lượng sinh học theo quy định của từng nhóm sản phẩm.",
          "Giảm phát thải carbon hóa thạch nhờ nguồn nguyên liệu thực vật tái tạo.",
          "Kiểm nghiệm độc lập tỷ lệ carbon sinh học."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Chứng nhận hàm lượng sinh học USDA BioBased",
        docTitle: "Hồ sơ tỷ lệ nguyên liệu gốc thực vật USDA BioBased",
        auditNote: "Xác nhận tỷ lệ cao chiết xuất thực vật trong công thức tẩy rửa gia dụng."
      },
      howVerified: "Phòng thí nghiệm độc lập đo tỷ lệ carbon sinh học theo chuẩn ASTM D6866 cho USDA.",
      officialLinks: [{ label: "USDA BioPreferred", url: "https://www.biopreferred.gov/BioPreferred/faces/pages/BiobasedProducts.xhtml" }]
    },

    eu_ecolabel: {
      id: "eu_ecolabel",
      greenTag: "water-safe",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "water",
      title: "EU Ecolabel",
      emblem: { code: "EU", sub: "ECO", tone: "water" },
      summary: "Nhãn sinh thái chính thức của Ủy ban Châu Âu cho chất tẩy rửa và sản phẩm tiêu dùng xanh.",
      scheme: {
        org: "Ủy ban Châu Âu (European Commission)",
        standardCode: "EU Ecolabel",
        name: "Nhãn sinh thái châu Âu EU Ecolabel",
        definition: "Đánh giá toàn bộ vòng đời sản phẩm từ nguồn nguyên liệu, năng lượng sản xuất, khả năng phân hủy sinh học cho đến bao bì thải bỏ.",
        criteria: [
          "Hạn chế tối đa hóa chất gây hại hệ thủy sinh và nguồn nước thải.",
          "Khả năng phân hủy sinh học cao của hoạt chất tẩy rửa.",
          "Giảm thiểu chất thải bao bì và tối ưu định lượng sử dụng."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Nhãn sinh thái châu Âu EU Ecolabel",
        docTitle: "Hồ sơ tiêu chuẩn sinh thái vòng đời sản phẩm EU",
        auditNote: "Đáp ứng tiêu chuẩn giảm tải hóa chất và bảo vệ hệ sinh thái nước."
      },
      howVerified: "Cơ quan có thẩm quyền tại EU thẩm định hồ sơ vòng đời và kiểm nghiệm hiệu suất.",
      officialLinks: [{ label: "EU Ecolabel", url: "https://green-forum.ec.europa.eu/green-business/eu-ecolabel_en" }]
    },

    bpi_compostable: {
      id: "bpi_compostable",
      greenTag: "biodegradable",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "compost",
      title: "BPI Compostable",
      emblem: { code: "BPI", sub: "ASTM", tone: "compost" },
      summary: "Chứng nhận bao bì & nhựa sinh học phân hủy hoàn toàn chuẩn Mỹ (ASTM D6400 / D6868), không PFAS.",
      scheme: {
        org: "Biodegradable Products Institute (Mỹ)",
        standardCode: "ASTM D6400 · BPI",
        name: "Chứng nhận bao bì phân hủy sinh học BPI Compostable",
        definition: "BPI kiểm nghiệm độc lập khả năng phân hủy sinh học hoàn toàn thành mùn hữu cơ an toàn và yêu cầu không bổ sung hóa chất chống thấm PFAS.",
        criteria: [
          "Phân hủy sinh học hoàn toàn không để lại mảnh vi nhựa.",
          "Không chứa hóa chất flo PFAS và kim loại nặng vượt ngưỡng.",
          "Đảm bảo an toàn cho đất trồng sau quá trình ủ compost."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Chứng nhận BPI Compostable (Mỹ)",
        docTitle: "Chứng nhận ASTM D6400 & kết quả kiểm nghiệm không PFAS",
        auditNote: "Đã xác nhận vật liệu sinh học đạt chuẩn phân hủy hoàn toàn."
      },
      howVerified: "Phòng thử nghiệm được BPI công nhận kiểm nghiệm trực tiếp mẫu vật liệu.",
      officialLinks: [{ label: "BPI Compostable", url: "https://bpiworld.org/certification" }]
    },

    tcvn_13114: {
      id: "tcvn_13114",
      greenTag: "biodegradable",
      type: "certification",
      typeLabel: "Chứng nhận quốc gia",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "compost",
      title: "TCVN 13114 · Tự hủy Việt Nam",
      emblem: { code: "TCVN", sub: "13114", tone: "compost" },
      summary: "Tiêu chuẩn Quốc gia Việt Nam về túi/nhựa phân hủy sinh học hoàn toàn, không để lại hạt vi nhựa.",
      scheme: {
        org: "Tổng cục Tiêu chuẩn Đo lường Chất lượng Việt Nam",
        standardCode: "TCVN 13114:2020",
        name: "Tiêu chuẩn Quốc gia về nhựa phân hủy sinh học hoàn toàn",
        definition: "Quy định các chỉ tiêu kỹ thuật và phương pháp thử đối với nhựa và túi phân hủy sinh học hoàn toàn tại Việt Nam, tương thích chuẩn quốc tế EN 13432 / ASTM D6400.",
        criteria: [
          "Phân hủy sinh học hoàn toàn thành CO₂, nước và sinh khối hữu cơ.",
          "Không chứa nhựa PE/PP thông thường gây tồn dư vi nhựa.",
          "Kiểm soát nghiêm ngặt hàm lượng kim loại nặng và độc tính sinh thái."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Chứng nhận hợp chuẩn TCVN 13114",
        docTitle: "Giấy chứng nhận hợp chuẩn TCVN 13114 & phiếu thử nghiệm",
        auditNote: "Đã đối chiếu mã chứng nhận phân hủy sinh học hoàn toàn trên SKU."
      },
      howVerified: "Tổ chức chứng nhận hợp chuẩn tại Việt Nam kiểm nghiệm và cấp chứng chỉ theo lô.",
      officialLinks: [{ label: "VSQI · Tiêu chuẩn TCVN", url: "https://vsqi.gov.vn" }]
    },

    haccp_iso_quality: {
      id: "haccp_iso_quality",
      greenTag: "water-safe",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "durability",
      title: "HACCP CODEX 2020 & ISO 9001:2015",
      emblem: { code: "ISO", sub: "HACCP", tone: "durability" },
      summary: "Hệ thống quản lý chất lượng & kiểm soát an toàn sản xuất đạt chuẩn quốc tế HACCP CODEX 2020 và ISO 9001:2015.",
      scheme: {
        org: "Tổ chức kiểm định quốc tế (ISO / Codex Alimentarius)",
        standardCode: "CXC 1-1969 · ISO 9001:2015",
        name: "Chứng nhận hệ thống an toàn sản xuất & quản lý chất lượng",
        definition: "Kiểm soát chặt chẽ các mối nguy trong quy trình lên men enzyme, chiết rót và đóng gói nhằm đảm bảo độ ổn định, tinh khiết và an toàn cho người tiêu dùng.",
        criteria: [
          "Kiểm soát điểm tới hạn (HACCP) trong toàn bộ quy trình lên men và đóng gói.",
          "Truy xuất nguồn gốc lô sản xuất và nguyên liệu minh bạch.",
          "Duy trì kiểm tra chất lượng đồng nhất theo ISO 9001:2015."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Chứng chỉ HACCP CODEX 2020 & ISO 9001:2015",
        docTitle: "Chứng nhận hệ thống quản lý an toàn sản xuất nhà máy",
        auditNote: "Nhà máy sản xuất đã được đánh giá chứng nhận định kỳ bởi tổ chức kiểm định độc lập."
      },
      howVerified: "Tổ chức chứng nhận quốc tế đánh giá trực tiếp nhà xưởng và hồ sơ kiểm soát chất lượng.",
      officialLinks: [
        { label: "FAO/WHO · HACCP CODEX", url: "https://www.fao.org/good-hygiene-practices-haccp-toolbox/en" },
        { label: "ISO 9001:2015", url: "https://committee.iso.org/sites/tc176sc2/home/projects/published/iso-9001-2015.html" }
      ]
    },

    iso_22716_gmp: {
      id: "iso_22716_gmp",
      greenTag: "water-safe",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "durability",
      title: "ISO 22716 (GMP Mỹ phẩm)",
      emblem: { code: "GMP", sub: "22716", tone: "durability" },
      summary: "Tiêu chuẩn Thực hành sản xuất tốt (GMP) quốc tế dành cho mỹ phẩm, nước rửa tay và chăm sóc cá nhân.",
      scheme: {
        org: "Tổ chức Tiêu chuẩn hóa Quốc tế (ISO)",
        standardCode: "ISO 22716:2007",
        name: "Thực hành sản xuất tốt (GMP) cho ngành mỹ phẩm",
        definition: "Quy định nghiêm ngặt về vệ sinh nhà xưởng, kiểm nghiệm vi sinh, bảo quản nguyên liệu và kiểm soát chất lượng cho sản phẩm tiếp xúc trực tiếp với da.",
        criteria: [
          "Quy trình sản xuất vô trùng, kiểm soát chỉ tiêu vi sinh và kim loại nặng.",
          "Truy xuất lô nguyên liệu và thành phẩm theo tiêu chuẩn mỹ phẩm.",
          "Đảm bảo tính ổn định và an toàn cho da nhạy cảm."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Tiêu chuẩn sản xuất mỹ phẩm ISO 22716",
        docTitle: "Chứng nhận nhà máy đạt chuẩn GMP mỹ phẩm ISO 22716",
        auditNote: "Áp dụng cho sản phẩm nước rửa tay hữu cơ và chăm sóc cá nhân."
      },
      howVerified: "Đơn vị kiểm định ISO đánh giá định kỳ cơ sở sản xuất và hồ sơ công bố sản phẩm.",
      officialLinks: [{ label: "EU · ISO 22716 GMP", url: "https://single-market-economy.ec.europa.eu/single-market/goods/european-standards/harmonised-standards/cosmetic-products_en" }]
    },

    fda_lfgb_food_contact: {
      id: "fda_lfgb_food_contact",
      greenTag: "plastic-free",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "material",
      title: "FDA Food Contact / LFGB (Đức)",
      emblem: { code: "FDA", sub: "LFGB", tone: "material" },
      summary: "Vật dụng tiếp xúc thực phẩm (inox 304/316, ống hút thực vật, vải sáp ong) đạt chuẩn an toàn FDA (Mỹ) & LFGB (Đức).",
      scheme: {
        org: "FDA (Hoa Kỳ) & LFGB (CHLB Đức)",
        standardCode: "FDA 21 CFR · LFGB",
        name: "Chứng nhận vật liệu an toàn tiếp xúc thực phẩm",
        definition: "Kiểm định khắt khe khả năng thôi nhiễm hóa chất, mùi vị và kim loại nặng khi vật liệu tiếp xúc trực tiếp với đồ uống nóng/lạnh hoặc thực phẩm tươi sống.",
        criteria: [
          "100% không chứa BPA, Phthalate hay kim loại nặng vượt ngưỡng an toàn.",
          "Không biến đổi mùi vị hay thôi nhiễm hóa chất khi gặp nhiệt độ nóng/lạnh.",
          "An toàn tái sử dụng hoặc tiếp xúc trực tiếp với thực phẩm."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Tiêu chuẩn tiếp xúc thực phẩm FDA & LFGB",
        docTitle: "Kết quả thử nghiệm an toàn tiếp xúc thực phẩm",
        auditNote: "Xác nhận vật liệu đạt chuẩn an toàn thực phẩm quốc tế."
      },
      howVerified: "Phòng thử nghiệm đạt chuẩn quốc tế thực hiện kiểm nghiệm thôi nhiễm vật liệu tiếp xúc thực phẩm.",
      officialLinks: [{ label: "SGS Food Contact Materials", url: "https://www.sgs.com/en-vn/service-groups/food-contact-materials" }]
    },

    grs_recycled: {
      id: "grs_recycled",
      greenTag: "durable",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "durability",
      title: "GRS (Global Recycled Standard)",
      emblem: { code: "GRS", sub: "RECYCLE", tone: "durability" },
      summary: "Tiêu chuẩn tái chế toàn cầu của Textile Exchange kiểm chứng hàm lượng vật liệu tái chế và quy trình xanh.",
      scheme: {
        org: "Textile Exchange (Quốc tế)",
        standardCode: "GRS 4.0",
        name: "Tiêu chuẩn Vật liệu Tái chế Toàn cầu",
        definition: "Xác minh nguồn gốc vật liệu tái chế theo chuỗi hành trình, đồng thời kiểm soát hóa chất an toàn và tiêu chuẩn môi trường xã hội tại nhà máy.",
        criteria: [
          "Truy xuất minh bạch tỷ lệ sợi/vật liệu tái chế được kiểm chứng.",
          "Hạn chế hóa chất độc hại trong quá trình dệt nhuộm và hoàn tất.",
          "Giảm tiêu thụ tài nguyên nguyên sinh và phát thải sản xuất."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Chứng nhận vật liệu tái chế GRS",
        docTitle: "Chứng chỉ chuỗi hành trình vật liệu tái chế GRS",
        auditNote: "Đáp ứng tiêu chuẩn vật liệu tái chế bền vững cho túi tái sử dụng."
      },
      howVerified: "Tổ chức chứng nhận độc lập kiểm toán chuỗi cung ứng vật liệu tái chế hằng năm.",
      officialLinks: [{ label: "Textile Exchange · GRS", url: "https://hub.textileexchange.org/home/site-wide-content/standards-faqs" }]
    },

    sgs_reach_safe: {
      id: "sgs_reach_safe",
      greenTag: "biodegradable",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "compost",
      title: "SGS / REACH (Không vi nhựa)",
      emblem: { code: "SGS", sub: "REACH", tone: "compost" },
      summary: "Kiểm định SGS / REACH xác nhận sợi thực vật tự nhiên không hóa chất tẩy trắng, không vi nhựa và dễ phân hủy.",
      scheme: {
        org: "SGS · Quy chuẩn REACH (Châu Âu)",
        standardCode: "SGS · EU REACH",
        name: "Kiểm nghiệm an toàn vật liệu tự nhiên & phân hủy sinh học",
        definition: "Đảm bảo vật liệu xơ mướp, cỏ tự nhiên không tồn dư chất tẩy trắng quang học, thuốc trừ sâu hay hóa chất hạn chế theo danh mục REACH.",
        criteria: [
          "100% xơ thực vật tự nhiên không pha sợi nhựa tổng hợp.",
          "Không tồn dư chất tẩy trắng clo hay hóa chất độc hại.",
          "Phân hủy sinh học hoàn toàn trong môi trường tự nhiên sau khi thải bỏ."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Báo cáo thử nghiệm SGS / REACH",
        docTitle: "Kết quả kiểm định không hóa chất độc hại & phân hủy sinh học",
        auditNote: "Vật liệu tự nhiên an toàn tiếp xúc đồ dùng bếp và đồ uống."
      },
      howVerified: "Tổ chức kiểm định độc lập SGS thử nghiệm mẫu vật liệu theo bộ tiêu chí REACH.",
      officialLinks: [{ label: "SGS Food Contact Materials", url: "https://www.sgs.com/en-vn/service-groups/food-contact-materials" }]
    },

    ecocert_organic: {
      id: "ecocert_organic",
      greenTag: "plant-based",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "botanical",
      title: "Ecocert",
      emblem: { code: "ECO", sub: "CERT", tone: "botanical" },
      summary: "Chứng nhận nguyên liệu hữu cơ và quy trình sản xuất xanh do Ecocert (Pháp) thẩm định.",
      scheme: {
        org: "Ecocert (Pháp)",
        standardCode: "ECOCERT Greenlife",
        name: "Chứng nhận nguyên liệu tự nhiên & hữu cơ Ecocert",
        definition: "Ecocert đánh giá nguồn gốc nguyên liệu thực vật, quy trình chiết xuất thân thiện môi trường và bao bì có khả năng tái chế.",
        criteria: [
          "Tỷ lệ cao thành phần có nguồn gốc tự nhiên và hữu cơ.",
          "Không sử dụng paraben, silicone, hương liệu và chất màu tổng hợp bị cấm.",
          "Quy trình sản xuất và đóng gói kiểm soát tác động môi trường."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Chứng nhận quốc tế Ecocert (Pháp)",
        docTitle: "Hồ sơ nguyên liệu hữu cơ & quy trình xanh Ecocert",
        auditNote: "Đã đối chiếu bảng thành phần thảo mộc và tiêu chuẩn sản xuất sạch."
      },
      howVerified: "Tổ chức Ecocert kiểm toán định kỳ nguồn nguyên liệu và cơ sở sản xuất.",
      officialLinks: [{ label: "Ecocert · COSMOS", url: "https://www.ecocert.com/en/certification-detail/natural-and-organic-cosmetics-cosmos" }]
    },

    iso_9001: {
      id: "iso_9001",
      greenTag: "water-safe",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "durability",
      title: "ISO 9001:2015",
      emblem: { code: "ISO", sub: "9001", tone: "durability" },
      summary: "Hệ thống quản lý chất lượng đạt tiêu chuẩn quốc tế ISO 9001:2015 đảm bảo quy trình sản xuất ổn định và minh bạch.",
      scheme: {
        org: "Tổ chức Tiêu chuẩn hóa Quốc tế (ISO)",
        standardCode: "ISO 9001:2015",
        name: "Hệ thống quản lý chất lượng ISO 9001:2015",
        definition: "Chuẩn quốc tế quy định yêu cầu kiểm soát chất lượng xuyên suốt từ đầu vào nguyên liệu đến đóng gói và truy xuất lô sản phẩm.",
        criteria: [
          "Kiểm soát chất lượng đồng nhất theo từng lô sản xuất.",
          "Truy xuất rõ ràng nguồn nguyên liệu và hồ sơ thử nghiệm.",
          "Đánh giá giám sát định kỳ hằng năm bởi tổ chức chứng nhận độc lập."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Chứng chỉ hệ thống quản lý chất lượng ISO 9001:2015",
        docTitle: "Chứng nhận ISO 9001:2015 của cơ sở sản xuất",
        auditNote: "Quy trình sản xuất được đánh giá tuân thủ tiêu chuẩn chất lượng quốc tế."
      },
      howVerified: "Đơn vị chứng nhận độc lập kiểm toán định kỳ nhà máy và hệ thống quản lý chất lượng.",
      officialLinks: [{ label: "ISO 9001:2015", url: "https://committee.iso.org/sites/tc176sc2/home/projects/published/iso-9001-2015.html" }]
    },

    ocop_vn: {
      id: "ocop_vn",
      greenTag: "plant-based",
      type: "certification",
      typeLabel: "Chứng nhận quốc gia",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "fairness",
      title: "OCOP Việt Nam",
      emblem: { code: "OCOP", sub: "VN", tone: "fairness" },
      summary: "Sản phẩm bản địa đạt chuẩn chương trình OCOP Việt Nam, tận dụng nông sản địa phương an toàn và bền vững.",
      scheme: {
        org: "Chương trình Mỗi xã một sản phẩm (OCOP Việt Nam)",
        standardCode: "OCOP · Nông sản xanh",
        name: "Chứng nhận sản phẩm đặc trưng địa phương đạt chuẩn OCOP",
        definition: "Đánh giá chất lượng, truy xuất nguồn gốc nông sản bản địa, vệ sinh an toàn sản xuất và giá trị đóng góp cho kinh tế xanh địa phương.",
        criteria: [
          "Nguồn nguyên liệu nông sản bản địa rõ xuất xứ (vỏ dứa, sả chanh, quế...).",
          "Đạt kiểm định an toàn, quy chuẩn nhãn mác và quy trình sản xuất sạch.",
          "Được hội đồng OCOP đánh giá và công nhận theo chu kỳ."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Quyết định công nhận sản phẩm OCOP",
        docTitle: "Hồ sơ chứng nhận OCOP & nguồn nguyên liệu bản địa",
        auditNote: "Đã đối chiếu hồ sơ chất lượng sản phẩm và nguồn nguyên liệu thực vật trong nước."
      },
      howVerified: "Hội đồng đánh giá OCOP thẩm định trực tiếp hồ sơ chất lượng, mẫu sản phẩm và cơ sở sản xuất.",
      officialLinks: [{ label: "Cổng thông tin OCOP Việt Nam", url: "http://ocop.gov.vn" }]
    },

    din_certco: {
      id: "din_certco",
      greenTag: "biodegradable",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "compost",
      title: "DIN CERTCO / EN 13432",
      emblem: { code: "DIN", sub: "13432", tone: "compost" },
      summary: "Bao bì và vật dụng phân hủy sinh học đạt chuẩn châu Âu EN 13432 do DIN CERTCO (Đức) cấp chứng nhận.",
      scheme: {
        org: "DIN CERTCO (Đức / EU)",
        standardCode: "DIN EN 13432",
        name: "Chứng nhận bao bì phân hủy sinh học chuẩn Châu Âu",
        definition: "DIN CERTCO cấp dấu chứng nhận Seedling cho sản phẩm đáp ứng đầy đủ yêu cầu phân hủy sinh học, phân rã và an toàn sinh thái theo EN 13432.",
        criteria: [
          "Phân hủy sinh học tối thiểu 90% trong vòng 6 tháng ở điều kiện ủ chuẩn.",
          "Không để lại mảnh vi nhựa hay kim loại nặng vượt ngưỡng cho phép.",
          "Đảm bảo an toàn cho đất và cây trồng sau khi ủ phân hữu cơ."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Chứng nhận DIN CERTCO EN 13432",
        docTitle: "Hồ sơ thử nghiệm phân hủy sinh học chuẩn Đức / EU",
        auditNote: "Đã đối chiếu tiêu chuẩn bao bì sinh học không chứa nhựa PE/PP truyền thống."
      },
      howVerified: "Phòng thử nghiệm được DIN CERTCO công nhận kiểm nghiệm vật liệu và đánh giá định kỳ.",
      officialLinks: [{ label: "DIN CERTCO · EN 13432", url: "https://www.dincertco.de/din-certco/en/main-navigation/products-and-services/certification-of-products/environmental-field/industrial-compostable-products/" }]
    },

    fda_food_contact: {
      id: "fda_food_contact",
      greenTag: "plastic-free",
      type: "certification",
      typeLabel: "Chứng nhận quốc tế",
      status: "verified",
      statusLabel: "Đã kiểm chứng",
      theme: "material",
      title: "FDA Food Contact",
      emblem: { code: "FDA", sub: "FOOD", tone: "material" },
      summary: "Vật dụng tiếp xúc trực tiếp thực phẩm & đồ uống đạt chuẩn an toàn FDA (Hoa Kỳ), không thôi nhiễm chất độc hại.",
      scheme: {
        org: "Cục Quản lý Thực phẩm và Dược phẩm Hoa Kỳ (FDA)",
        standardCode: "FDA 21 CFR",
        name: "Tiêu chuẩn an toàn vật liệu tiếp xúc thực phẩm FDA",
        definition: "Kiểm soát độ an toàn của vật liệu tiếp xúc thực phẩm và đồ uống (ống hút thực vật, vải sáp ong, inox), đảm bảo không thôi nhiễm hóa chất độc hại.",
        criteria: [
          "Không chứa BPA, Phthalate hay kim loại nặng vượt ngưỡng an toàn.",
          "An toàn khi tiếp xúc đồ uống nóng/lạnh và thực phẩm tươi sống.",
          "Không làm biến đổi mùi vị thực phẩm trong quá trình sử dụng."
        ],
        validUntil: "12/2027"
      },
      evidence: {
        classification: "Tiêu chuẩn an toàn tiếp xúc thực phẩm FDA",
        docTitle: "Kết quả thử nghiệm thôi nhiễm vật liệu tiếp xúc thực phẩm",
        auditNote: "Đáp ứng ngưỡng an toàn vật liệu tiếp xúc trực tiếp với đồ ăn và thức uống."
      },
      howVerified: "Phòng thử nghiệm độc lập thực hiện kiểm nghiệm vật liệu theo quy định FDA 21 CFR.",
      officialLinks: [{ label: "SGS Food Contact Materials", url: "https://www.sgs.com/en-vn/service-groups/food-contact-materials" }]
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

  function formatLinkHost(url) {
    try {
      return new URL(url).hostname.replace(/^www\./i, "");
    } catch {
      return url;
    }
  }

  function escapeLinkAttr(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderOfficialLinksHtml(claim) {
    const links = Array.isArray(claim && claim.officialLinks)
      ? claim.officialLinks.filter((item) => item && item.url)
      : [];
    if (!links.length) return "";

    const itemsHtml = links.map((item) => {
      const safeUrl = escapeLinkAttr(item.url);
      const safeLabel = escapeLinkAttr(item.label || claim.title || "Xem chứng nhận");
      const safeHost = escapeLinkAttr(formatLinkHost(item.url));
      return `
        <a
          class="claim-official-link"
          href="${safeUrl}"
          target="_blank"
          rel="noopener noreferrer"
          title="Mở trang chính thức ${safeLabel} trong tab mới"
        >
          <span class="claim-official-link-main">
            <span class="claim-official-link-text">${safeLabel}</span>
            <span class="claim-official-link-host">${safeHost}</span>
          </span>
          <svg class="ico claim-official-link-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M14 4h6v6"/>
            <path d="M20 4l-8.5 8.5"/>
            <path d="M18 14.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4.5"/>
          </svg>
        </a>
      `;
    }).join("");

    return `
      <div class="claim-official-links">
        <div class="claim-official-links-label">Trang chính thức của tổ chức chứng nhận</div>
        <div class="claim-official-links-list">${itemsHtml}</div>
      </div>
    `;
  }

  return {
    THEMES,
    CATALOG,
    getForProduct,
    getById,
    bannerSvg,
    emblemHtml,
    renderOfficialLinksHtml
  };
})();

if (typeof module !== "undefined") module.exports = { GreenClaims };
