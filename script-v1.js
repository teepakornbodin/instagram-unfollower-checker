(async () => {
  const targetUser = "your_username"; // ชื่อ IG ของคุณ
  console.log("🚀 เริ่มต้นการทำงาน... (อาจใช้เวลา 10-30 วินาที)");

  try {
    // ดึงข้อมูลพื้นฐานและ ID ของเราก่อน
    const userRes = await fetch(
      `https://www.instagram.com/api/v1/users/web_profile_info/?username=${targetUser}`,
      {
        headers: { "x-ig-app-id": "936619743392459" },
      },
    );
    const userData = await userRes.json();
    const userId = userData.data.user.id;

    const fetchAll = async (type) => {
      let items = [];
      let nextMaxId = "";
      let hasMore = true;
      console.log(`🔍 กำลังดึงข้อมูล ${type}...`);

      while (hasMore) {
        const url = `https://www.instagram.com/api/v1/friendships/${userId}/${type}/?count=50&max_id=${nextMaxId}`;
        const res = await fetch(url, {
          headers: { "x-ig-app-id": "936619743392459" },
        });
        const data = await res.json();

        items = items.concat(data.users.map((u) => u.username));
        nextMaxId = data.next_max_id;
        hasMore = !!nextMaxId;

        // หน่วงเวลาเล็กน้อยกันโดนแบน
        await new Promise((r) => setTimeout(r, 1000));
      }
      return items;
    };

    const following = await fetchAll("following");
    const followers = await fetchAll("followers");

    const nonFollowers = following.filter((u) => !followers.includes(u));

    console.log("✅ ตรวจสอบเสร็จสิ้น!");
    console.log(
      `สรุป: คุณฟอลเขาแต่เขาไม่ฟอลกลับทั้งหมด ${nonFollowers.length} คน`,
    );

    if (nonFollowers.length > 0) {
      console.table(
        nonFollowers.map((name) => ({ รายชื่อที่ไม่ฟอลกลับ: name })),
      );
    } else {
      console.log("ยินดีด้วย! ทุกคนที่คุณฟอล เขาฟอลคุณกลับหมดเลย");
    }
  } catch (err) {
    console.error("❌ พังซะแล้ว!: ", err);
    console.log(
      "วิธีแก้: ลองปิดหน้าต่าง Console แล้วเปิดใหม่ หรือลองเช็คว่าชื่อ Username พิมพ์ถูกไหม",
    );
  }
})();
