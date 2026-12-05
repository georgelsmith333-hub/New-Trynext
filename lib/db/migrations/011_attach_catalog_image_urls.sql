-- Attach the reviewed unique catalog mockups to the 60 activated draft products.
-- Safe to rerun: slug-scoped, exact-count guarded, and writes only image_url/images.
DO $$
DECLARE
  matched_count INTEGER;
  updated_count INTEGER;
BEGIN
  CREATE TEMP TABLE _catalog_image_urls (slug TEXT PRIMARY KEY, image_url TEXT NOT NULL) ON COMMIT DROP;
  INSERT INTO _catalog_image_urls (slug, image_url) VALUES
    ('draft-short-sleeve-t-shirt-dhaka-skyline', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/RBoIxQvYvjBdoYjv.jpg'),
    ('draft-short-sleeve-t-shirt-rickshaw-lines', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/QGLxACrJLDznqUMH.jpg'),
    ('draft-short-sleeve-t-shirt-monsoon-geometry', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/hWBPuUNYOpWqAnsb.jpg'),
    ('draft-short-sleeve-t-shirt-old-town-lettering', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/qGsAYlGhLGjmiIxu.jpg'),
    ('draft-short-sleeve-t-shirt-river-delta', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/nBLLwFLktzCSkDBt.jpg'),
    ('draft-short-sleeve-t-shirt-tea-garden-shapes', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/LxTveRkaQrfKJbSM.jpg'),
    ('draft-short-sleeve-t-shirt-sunset-over-bengal', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/laQazBocOEuzScBS.jpg'),
    ('draft-short-sleeve-t-shirt-minimal-tiger-stripe', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/tThiiSuHDLCBvtPu.jpg'),
    ('draft-short-sleeve-t-shirt-weekend-street-grid', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/UNfAIRwvoxvZRxvc.jpg'),
    ('draft-short-sleeve-t-shirt-everyday-good-energy', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/fKTDtcChJAKrYTHH.jpg'),
    ('draft-long-sleeve-shirt-dhaka-after-dark', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/cLOvHXOYWgQjDyCh.jpg'),
    ('draft-long-sleeve-shirt-river-current', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/USFWEaeuZArOoIAs.jpg'),
    ('draft-long-sleeve-shirt-bengal-coordinates', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/xDVofVWcdVcQYZPK.jpg'),
    ('draft-long-sleeve-shirt-rainy-day-club', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/bPowvlNkCgxCSQiz.jpg'),
    ('draft-long-sleeve-shirt-quiet-motion', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/VaMgidgoapZsMVCy.jpg'),
    ('draft-long-sleeve-shirt-city-bicycle', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/HtOiEUnBEujghzRY.jpg'),
    ('draft-long-sleeve-shirt-heritage-type', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/MtGKDOIxeOLVPpWz.jpg'),
    ('draft-long-sleeve-shirt-north-star-lines', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/CTjGRBAMooIkvgWF.jpg'),
    ('draft-long-sleeve-shirt-streetlight-study', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/KNlclEdMgSJZFYbi.jpg'),
    ('draft-long-sleeve-shirt-made-for-the-journey', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/UMmyaDmporVcHFKd.jpg'),
    ('draft-hoodie-night-market', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/iPROYoSSdQWojzDW.jpg'),
    ('draft-hoodie-dhaka-transit', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/cpmyokKkUXjplwcB.jpg'),
    ('draft-hoodie-cloud-break', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/MhxuaJKAegTaORkn.jpg'),
    ('draft-hoodie-river-runner', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/ZmzDaHRWFNWPzijZ.jpg'),
    ('draft-hoodie-quiet-rebel', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/CNsWGguiyPdRJwut.jpg'),
    ('draft-hoodie-monsoon-club', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/RmoMyGgVSNPIomFG.jpg'),
    ('draft-hoodie-bengal-block-print', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/GnsnetMsLtwbkVAp.jpg'),
    ('draft-hoodie-after-hours', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/qsZZomJqYJFKvSPa.jpg'),
    ('draft-hoodie-good-days-ahead', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/fwqURcGIMrbrLPlh.jpg'),
    ('draft-hoodie-city-shelter', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/UlmfQmOWCPMEkaJP.jpg'),
    ('draft-cap-tn-everyday', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/AiynWEvkXiThMkIB.jpg'),
    ('draft-cap-dhaka-coordinates', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/NyeUClBoTaZEKHjN.jpg'),
    ('draft-cap-river-mark', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/NptqjrBYHaDkTbUO.jpg'),
    ('draft-cap-sunrise-badge', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/lhKRzDZdqeIPqgyA.jpg'),
    ('draft-cap-street-grid', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/nNEPdBOysUGuAXCn.jpg'),
    ('draft-cap-bengal-wave', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/pTIdMFNnzfgIFHxc.jpg'),
    ('draft-cap-simple-signal', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/hYzbydejmoNnzvoA.jpg'),
    ('draft-cap-weekend-route', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/BKtKcOdfxWusCGUt.jpg'),
    ('draft-cap-good-energy', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/zfvUMKrkJBcfkDRb.jpg'),
    ('draft-cap-city-lines', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/hQRSnWunxJGvZMyf.jpg'),
    ('draft-mug-morning-dhaka', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/XpjwkxRvRZpmaOTe.jpg'),
    ('draft-mug-tea-break-club', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/FRtgFuhkcMHccQZu.jpg'),
    ('draft-mug-monsoon-desk', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/oJwSJmbDWdcNLkah.jpg'),
    ('draft-mug-river-morning', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/dyMYJNOHPvBaijxR.jpg'),
    ('draft-mug-small-joys', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/HuJFaPaIJhWvaoLj.jpg'),
    ('draft-mug-good-morning-type', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/OMbjSTpmipDYesSw.jpg'),
    ('draft-mug-old-town-cup', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/POSCDQCjplDFyruD.jpg'),
    ('draft-mug-bengal-sun', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/WGooicOoJzmIvntp.jpg'),
    ('draft-mug-workday-ritual', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/nNFyGMpTzwIGMjhu.jpg'),
    ('draft-mug-home-café', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/pvPwlNAwDukRyGTS.jpg'),
    ('draft-white-sublimation-water-bottle-dhaka-motion', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/TmjigCuJctgDHmUn.jpg'),
    ('draft-white-sublimation-water-bottle-river-flow', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/FkKbvUWoVNVarDNf.jpg'),
    ('draft-white-sublimation-water-bottle-daily-reset', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/JVTWxhRgKfJVRfqE.jpg'),
    ('draft-white-sublimation-water-bottle-monsoon-blue', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/djqemPtsyHBNPbAQ.jpg'),
    ('draft-white-sublimation-water-bottle-bengal-lines', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/wGCNBRAZnZzfKino.jpg'),
    ('draft-white-sublimation-water-bottle-move-light', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/NseSugzkEtBcLmER.jpg'),
    ('draft-white-sublimation-water-bottle-city-hike', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/vdilTKcOabiotfnU.jpg'),
    ('draft-white-sublimation-water-bottle-simple-current', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/LvkreevaiVUatlrI.jpg'),
    ('draft-white-sublimation-water-bottle-everyday-orbit', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/zOtYchUXZYQhpdiK.jpg'),
    ('draft-white-sublimation-water-bottle-good-route', 'https://files.manuscdn.com/user_upload_by_module/session_file/310519663885134169/bqnxLIrcOSfOBHAq.jpg');

  SELECT count(*) INTO matched_count
  FROM products p
  JOIN product_draft_proposals d ON d.slug = p.slug AND d.activated_product_id = p.id
  JOIN _catalog_image_urls i ON i.slug = p.slug
  WHERE d.review_status = 'activated';
  IF matched_count <> 60 THEN
    RAISE EXCEPTION 'catalog image guard: expected 60 activated matches, found %', matched_count;
  END IF;

  IF EXISTS (
    SELECT 1 FROM products p
    JOIN _catalog_image_urls i ON i.image_url = p.image_url
    WHERE p.slug NOT IN (SELECT slug FROM _catalog_image_urls)
  ) THEN
    RAISE EXCEPTION 'catalog image guard: a new URL already belongs to a non-target product';
  END IF;

  UPDATE products p
  SET image_url = i.image_url,
      images = jsonb_build_array(i.image_url),
      updated_at = NOW()
  FROM _catalog_image_urls i, product_draft_proposals d
  WHERE p.slug = i.slug
    AND d.slug = i.slug
    AND d.activated_product_id = p.id
    AND d.review_status = 'activated';
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  IF updated_count <> 60 THEN
    RAISE EXCEPTION 'catalog image guard: expected 60 updated rows, changed %', updated_count;
  END IF;
END $$;
