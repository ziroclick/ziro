-- Library Migration

    DELETE FROM term_relationships WHERE post_id IN (SELECT id FROM posts WHERE organization_id = 'org-adecra' AND type = 'document');
    DELETE FROM post_meta WHERE post_id IN (SELECT id FROM posts WHERE organization_id = 'org-adecra' AND type = 'document');
    DELETE FROM posts WHERE organization_id = 'org-adecra' AND type = 'document';
    DELETE FROM media WHERE organization_id = 'org-adecra' AND r2_key LIKE 'archivos/%';
    DELETE FROM terms WHERE organization_id = 'org-adecra' AND taxonomy = 'biblioteca_category';
    
        INSERT INTO terms (id, organization_id, taxonomy, name, slug, count)
        VALUES ('cat-lib-anuarios', 'org-adecra', 'biblioteca_category', 'Anuarios', 'anuarios', 0)
        ON CONFLICT(organization_id, taxonomy, slug) DO NOTHING;
        
        INSERT INTO terms (id, organization_id, taxonomy, name, slug, count)
        VALUES ('cat-lib-gestiones', 'org-adecra', 'biblioteca_category', 'Gestiones', 'gestiones', 0)
        ON CONFLICT(organization_id, taxonomy, slug) DO NOTHING;
        
        INSERT INTO terms (id, organization_id, taxonomy, name, slug, count)
        VALUES ('cat-lib-investigaciones', 'org-adecra', 'biblioteca_category', 'Investigaciones Económicas', 'investigaciones', 0)
        ON CONFLICT(organization_id, taxonomy, slug) DO NOTHING;
        
        INSERT INTO terms (id, organization_id, taxonomy, name, slug, count)
        VALUES ('cat-lib-alianzas', 'org-adecra', 'biblioteca_category', 'Alianzas', 'alianzas', 0)
        ON CONFLICT(organization_id, taxonomy, slug) DO NOTHING;
        
        INSERT INTO terms (id, organization_id, taxonomy, name, slug, count)
        VALUES ('cat-lib-normativas', 'org-adecra', 'biblioteca_category', 'Normativas', 'normativas', 0)
        ON CONFLICT(organization_id, taxonomy, slug) DO NOTHING;
        
        -- Post: Alianza Adecra Cedim y BIONEXO 1
        INSERT INTO posts (id, type, slug, title, content, status, author_id, organization_id, created_at, updated_at, published_at)
        VALUES ('23120fac-692c-4645-a01e-25f8aecbc57f', 'document', 'alianza-adecra-cedim-y-bionexo-1', 'Alianza Adecra Cedim y BIONEXO 1', 'Documento PDF: Alianza-Adecra-Cedim-y-BIONEXO-1.pdf', 'published', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'), datetime('now'), datetime('now'));
        
        INSERT INTO media (id, filename, mime_type, size, r2_key, author_id, organization_id, created_at)
        VALUES ('54fdcb7e-640e-4d62-b023-c572bd74a431', 'Alianza-Adecra-Cedim-y-BIONEXO-1.pdf', 'application/pdf', 0, 'archivos/Alianza-Adecra-Cedim-y-BIONEXO-1.pdf', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'));
        
        INSERT INTO post_meta (id, post_id, organization_id, key, value)
        VALUES ('df5341c6-aa85-4cbc-9dd6-d5f8b2b1cda0', '23120fac-692c-4645-a01e-25f8aecbc57f', 'org-adecra', 'attached_pdf_id', '54fdcb7e-640e-4d62-b023-c572bd74a431');
        
        INSERT INTO term_relationships (post_id, term_id, term_order)
        VALUES ('23120fac-692c-4645-a01e-25f8aecbc57f', 'cat-lib-alianzas', 0);
        
        UPDATE terms SET count = count + 1 WHERE id = 'cat-lib-alianzas';
        
        -- Post: Anuario 2022 AdecraCedim
        INSERT INTO posts (id, type, slug, title, content, status, author_id, organization_id, created_at, updated_at, published_at)
        VALUES ('5ccd9683-8fa1-4a6a-a29b-7b464772f348', 'document', 'anuario-2022-adecracedim', 'Anuario 2022 AdecraCedim', 'Documento PDF: Anuario-2022-AdecraCedim.pdf', 'published', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'), datetime('now'), datetime('now'));
        
        INSERT INTO media (id, filename, mime_type, size, r2_key, author_id, organization_id, created_at)
        VALUES ('615c6e03-5882-4ee0-9b92-88a55672383a', 'Anuario-2022-AdecraCedim.pdf', 'application/pdf', 0, 'archivos/Anuario-2022-AdecraCedim.pdf', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'));
        
        INSERT INTO post_meta (id, post_id, organization_id, key, value)
        VALUES ('92aced56-ae19-436d-a0f9-e7f03bc8ffc5', '5ccd9683-8fa1-4a6a-a29b-7b464772f348', 'org-adecra', 'attached_pdf_id', '615c6e03-5882-4ee0-9b92-88a55672383a');
        
        INSERT INTO term_relationships (post_id, term_id, term_order)
        VALUES ('5ccd9683-8fa1-4a6a-a29b-7b464772f348', 'cat-lib-anuarios', 0);
        
        UPDATE terms SET count = count + 1 WHERE id = 'cat-lib-anuarios';
        
        -- Post: Colaborativa Altas ADECRA IECS
        INSERT INTO posts (id, type, slug, title, content, status, author_id, organization_id, created_at, updated_at, published_at)
        VALUES ('f58d6687-c28c-4a63-91d8-6138ad4e986d', 'document', 'colaborativa-altas-adecra-iecs', 'Colaborativa Altas ADECRA IECS', 'Documento PDF: Colaborativa-Altas-ADECRA-IECS.pdf', 'published', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'), datetime('now'), datetime('now'));
        
        INSERT INTO media (id, filename, mime_type, size, r2_key, author_id, organization_id, created_at)
        VALUES ('18269614-598a-4440-a6b8-ed15ff2249a6', 'Colaborativa-Altas-ADECRA-IECS.pdf', 'application/pdf', 0, 'archivos/Colaborativa-Altas-ADECRA-IECS.pdf', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'));
        
        INSERT INTO post_meta (id, post_id, organization_id, key, value)
        VALUES ('fb14c32f-bd70-4b7e-85eb-63948fbb9222', 'f58d6687-c28c-4a63-91d8-6138ad4e986d', 'org-adecra', 'attached_pdf_id', '18269614-598a-4440-a6b8-ed15ff2249a6');
        
        INSERT INTO term_relationships (post_id, term_id, term_order)
        VALUES ('f58d6687-c28c-4a63-91d8-6138ad4e986d', 'cat-lib-alianzas', 0);
        
        UPDATE terms SET count = count + 1 WHERE id = 'cat-lib-alianzas';
        
        -- Post: IECS ADECRA Colaborativa LPP_ok
        INSERT INTO posts (id, type, slug, title, content, status, author_id, organization_id, created_at, updated_at, published_at)
        VALUES ('03ae7137-677f-4637-8436-91af25a34926', 'document', 'iecs-adecra-colaborativa-lpp-ok', 'IECS ADECRA Colaborativa LPP_ok', 'Documento PDF: IECS-ADECRA-Colaborativa-LPP_ok.pdf', 'published', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'), datetime('now'), datetime('now'));
        
        INSERT INTO media (id, filename, mime_type, size, r2_key, author_id, organization_id, created_at)
        VALUES ('3a6c948e-385c-45fc-903d-12595981de62', 'IECS-ADECRA-Colaborativa-LPP_ok.pdf', 'application/pdf', 0, 'archivos/IECS-ADECRA-Colaborativa-LPP_ok.pdf', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'));
        
        INSERT INTO post_meta (id, post_id, organization_id, key, value)
        VALUES ('bd9cd8d0-22cf-4df1-b673-cfe3288cac77', '03ae7137-677f-4637-8436-91af25a34926', 'org-adecra', 'attached_pdf_id', '3a6c948e-385c-45fc-903d-12595981de62');
        
        INSERT INTO term_relationships (post_id, term_id, term_order)
        VALUES ('03ae7137-677f-4637-8436-91af25a34926', 'cat-lib-alianzas', 0);
        
        UPDATE terms SET count = count + 1 WHERE id = 'cat-lib-alianzas';
        
        -- Post: anuario adecra cedim 2023
        INSERT INTO posts (id, type, slug, title, content, status, author_id, organization_id, created_at, updated_at, published_at)
        VALUES ('a9a34743-3479-407c-ac22-fd23b24b9c72', 'document', 'anuario-adecra-cedim-2023', 'anuario adecra cedim 2023', 'Documento PDF: anuario-adecra-cedim-2023.pdf', 'published', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'), datetime('now'), datetime('now'));
        
        INSERT INTO media (id, filename, mime_type, size, r2_key, author_id, organization_id, created_at)
        VALUES ('373950ea-755a-43b6-a7f7-d6017e3bf4c0', 'anuario-adecra-cedim-2023.pdf', 'application/pdf', 0, 'archivos/anuario-adecra-cedim-2023.pdf', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'));
        
        INSERT INTO post_meta (id, post_id, organization_id, key, value)
        VALUES ('81aa2468-cc58-4512-b0b2-c45a71366791', 'a9a34743-3479-407c-ac22-fd23b24b9c72', 'org-adecra', 'attached_pdf_id', '373950ea-755a-43b6-a7f7-d6017e3bf4c0');
        
        INSERT INTO term_relationships (post_id, term_id, term_order)
        VALUES ('a9a34743-3479-407c-ac22-fd23b24b9c72', 'cat-lib-anuarios', 0);
        
        UPDATE terms SET count = count + 1 WHERE id = 'cat-lib-anuarios';
        
        -- Post: gestiones 2013 adecradecim
        INSERT INTO posts (id, type, slug, title, content, status, author_id, organization_id, created_at, updated_at, published_at)
        VALUES ('05f98b24-129a-4b37-b78a-27f787f036fb', 'document', 'gestiones-2013-adecradecim', 'gestiones 2013 adecradecim', 'Documento PDF: gestiones-2013-adecradecim.pdf', 'published', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'), datetime('now'), datetime('now'));
        
        INSERT INTO media (id, filename, mime_type, size, r2_key, author_id, organization_id, created_at)
        VALUES ('54d55a3c-18fc-4a93-a611-9435f9e76d91', 'gestiones-2013-adecradecim.pdf', 'application/pdf', 0, 'archivos/gestiones-2013-adecradecim.pdf', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'));
        
        INSERT INTO post_meta (id, post_id, organization_id, key, value)
        VALUES ('760224e4-de56-4e5e-894b-02c31fe838e0', '05f98b24-129a-4b37-b78a-27f787f036fb', 'org-adecra', 'attached_pdf_id', '54d55a3c-18fc-4a93-a611-9435f9e76d91');
        
        INSERT INTO term_relationships (post_id, term_id, term_order)
        VALUES ('05f98b24-129a-4b37-b78a-27f787f036fb', 'cat-lib-gestiones', 0);
        
        UPDATE terms SET count = count + 1 WHERE id = 'cat-lib-gestiones';
        
        -- Post: gestiones 2014 adecradecim
        INSERT INTO posts (id, type, slug, title, content, status, author_id, organization_id, created_at, updated_at, published_at)
        VALUES ('095b805e-c6da-42ce-9c01-680e92fb5a30', 'document', 'gestiones-2014-adecradecim', 'gestiones 2014 adecradecim', 'Documento PDF: gestiones-2014-adecradecim.pdf', 'published', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'), datetime('now'), datetime('now'));
        
        INSERT INTO media (id, filename, mime_type, size, r2_key, author_id, organization_id, created_at)
        VALUES ('af98b525-b9f4-406e-8d19-d501373f84c0', 'gestiones-2014-adecradecim.pdf', 'application/pdf', 0, 'archivos/gestiones-2014-adecradecim.pdf', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'));
        
        INSERT INTO post_meta (id, post_id, organization_id, key, value)
        VALUES ('cb4a0301-eb36-49b8-953c-eae3d0ab8bef', '095b805e-c6da-42ce-9c01-680e92fb5a30', 'org-adecra', 'attached_pdf_id', 'af98b525-b9f4-406e-8d19-d501373f84c0');
        
        INSERT INTO term_relationships (post_id, term_id, term_order)
        VALUES ('095b805e-c6da-42ce-9c01-680e92fb5a30', 'cat-lib-gestiones', 0);
        
        UPDATE terms SET count = count + 1 WHERE id = 'cat-lib-gestiones';
        
        -- Post: gestiones 2015 adecradecim
        INSERT INTO posts (id, type, slug, title, content, status, author_id, organization_id, created_at, updated_at, published_at)
        VALUES ('ec54f254-f553-438e-a4b9-868719eed110', 'document', 'gestiones-2015-adecradecim', 'gestiones 2015 adecradecim', 'Documento PDF: gestiones-2015-adecradecim.pdf', 'published', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'), datetime('now'), datetime('now'));
        
        INSERT INTO media (id, filename, mime_type, size, r2_key, author_id, organization_id, created_at)
        VALUES ('0983a89a-8005-4db2-b2c4-4f1d65c35c29', 'gestiones-2015-adecradecim.pdf', 'application/pdf', 0, 'archivos/gestiones-2015-adecradecim.pdf', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'));
        
        INSERT INTO post_meta (id, post_id, organization_id, key, value)
        VALUES ('b1c8dfc6-c381-46ab-83e4-8baa6ecd13a6', 'ec54f254-f553-438e-a4b9-868719eed110', 'org-adecra', 'attached_pdf_id', '0983a89a-8005-4db2-b2c4-4f1d65c35c29');
        
        INSERT INTO term_relationships (post_id, term_id, term_order)
        VALUES ('ec54f254-f553-438e-a4b9-868719eed110', 'cat-lib-gestiones', 0);
        
        UPDATE terms SET count = count + 1 WHERE id = 'cat-lib-gestiones';
        
        -- Post: gestiones 2016 adecradecim
        INSERT INTO posts (id, type, slug, title, content, status, author_id, organization_id, created_at, updated_at, published_at)
        VALUES ('7417731c-ea96-4d91-9713-4edff92bfb8f', 'document', 'gestiones-2016-adecradecim', 'gestiones 2016 adecradecim', 'Documento PDF: gestiones-2016-adecradecim.pdf', 'published', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'), datetime('now'), datetime('now'));
        
        INSERT INTO media (id, filename, mime_type, size, r2_key, author_id, organization_id, created_at)
        VALUES ('c0fa7b30-b62f-4383-a6c1-4c1d682a23e6', 'gestiones-2016-adecradecim.pdf', 'application/pdf', 0, 'archivos/gestiones-2016-adecradecim.pdf', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'));
        
        INSERT INTO post_meta (id, post_id, organization_id, key, value)
        VALUES ('4c68fc86-a7f7-4d84-90e6-407cef3e682a', '7417731c-ea96-4d91-9713-4edff92bfb8f', 'org-adecra', 'attached_pdf_id', 'c0fa7b30-b62f-4383-a6c1-4c1d682a23e6');
        
        INSERT INTO term_relationships (post_id, term_id, term_order)
        VALUES ('7417731c-ea96-4d91-9713-4edff92bfb8f', 'cat-lib-gestiones', 0);
        
        UPDATE terms SET count = count + 1 WHERE id = 'cat-lib-gestiones';
        
        -- Post: gestiones 2019 adecradecim
        INSERT INTO posts (id, type, slug, title, content, status, author_id, organization_id, created_at, updated_at, published_at)
        VALUES ('162a90c5-f2f7-4d75-b5ef-4b9e9a6d30fa', 'document', 'gestiones-2019-adecradecim', 'gestiones 2019 adecradecim', 'Documento PDF: gestiones-2019-adecradecim.pdf', 'published', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'), datetime('now'), datetime('now'));
        
        INSERT INTO media (id, filename, mime_type, size, r2_key, author_id, organization_id, created_at)
        VALUES ('d3cc79e1-5df4-43d0-9764-4426f5160e74', 'gestiones-2019-adecradecim.pdf', 'application/pdf', 0, 'archivos/gestiones-2019-adecradecim.pdf', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'));
        
        INSERT INTO post_meta (id, post_id, organization_id, key, value)
        VALUES ('23c20f24-fd70-4fa6-8a51-e0ede980af67', '162a90c5-f2f7-4d75-b5ef-4b9e9a6d30fa', 'org-adecra', 'attached_pdf_id', 'd3cc79e1-5df4-43d0-9764-4426f5160e74');
        
        INSERT INTO term_relationships (post_id, term_id, term_order)
        VALUES ('162a90c5-f2f7-4d75-b5ef-4b9e9a6d30fa', 'cat-lib-gestiones', 0);
        
        UPDATE terms SET count = count + 1 WHERE id = 'cat-lib-gestiones';
        
        -- Post: gestiones 2020 adecradecim
        INSERT INTO posts (id, type, slug, title, content, status, author_id, organization_id, created_at, updated_at, published_at)
        VALUES ('b8b97366-80c8-46de-a2c5-01d0183627e1', 'document', 'gestiones-2020-adecradecim', 'gestiones 2020 adecradecim', 'Documento PDF: gestiones-2020-adecradecim.pdf', 'published', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'), datetime('now'), datetime('now'));
        
        INSERT INTO media (id, filename, mime_type, size, r2_key, author_id, organization_id, created_at)
        VALUES ('7e54adbe-2094-470b-b1a3-c123b91ad91b', 'gestiones-2020-adecradecim.pdf', 'application/pdf', 0, 'archivos/gestiones-2020-adecradecim.pdf', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'));
        
        INSERT INTO post_meta (id, post_id, organization_id, key, value)
        VALUES ('d5f95f39-ffb1-4091-86a6-7d703a53350f', 'b8b97366-80c8-46de-a2c5-01d0183627e1', 'org-adecra', 'attached_pdf_id', '7e54adbe-2094-470b-b1a3-c123b91ad91b');
        
        INSERT INTO term_relationships (post_id, term_id, term_order)
        VALUES ('b8b97366-80c8-46de-a2c5-01d0183627e1', 'cat-lib-gestiones', 0);
        
        UPDATE terms SET count = count + 1 WHERE id = 'cat-lib-gestiones';
        
        -- Post: gestiones 2020 adecradecim_compressed
        INSERT INTO posts (id, type, slug, title, content, status, author_id, organization_id, created_at, updated_at, published_at)
        VALUES ('76d22e5b-00f3-4955-aa80-6ad3f7c699bc', 'document', 'gestiones-2020-adecradecim-compressed', 'gestiones 2020 adecradecim_compressed', 'Documento PDF: gestiones-2020-adecradecim_compressed.pdf', 'published', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'), datetime('now'), datetime('now'));
        
        INSERT INTO media (id, filename, mime_type, size, r2_key, author_id, organization_id, created_at)
        VALUES ('6d431dfe-0904-4627-bdda-a4e949669c39', 'gestiones-2020-adecradecim_compressed.pdf', 'application/pdf', 0, 'archivos/gestiones-2020-adecradecim_compressed.pdf', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'));
        
        INSERT INTO post_meta (id, post_id, organization_id, key, value)
        VALUES ('a6740cdd-5756-463d-8af7-6bc928ca1eb4', '76d22e5b-00f3-4955-aa80-6ad3f7c699bc', 'org-adecra', 'attached_pdf_id', '6d431dfe-0904-4627-bdda-a4e949669c39');
        
        INSERT INTO term_relationships (post_id, term_id, term_order)
        VALUES ('76d22e5b-00f3-4955-aa80-6ad3f7c699bc', 'cat-lib-gestiones', 0);
        
        UPDATE terms SET count = count + 1 WHERE id = 'cat-lib-gestiones';
        
        -- Post: gestiones 2021 adecracedim
        INSERT INTO posts (id, type, slug, title, content, status, author_id, organization_id, created_at, updated_at, published_at)
        VALUES ('45d0c758-ad96-42aa-ab44-11fcdf0a81ed', 'document', 'gestiones-2021-adecracedim', 'gestiones 2021 adecracedim', 'Documento PDF: gestiones-2021-adecracedim.pdf', 'published', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'), datetime('now'), datetime('now'));
        
        INSERT INTO media (id, filename, mime_type, size, r2_key, author_id, organization_id, created_at)
        VALUES ('b5299194-625a-46be-825a-23b4289b179c', 'gestiones-2021-adecracedim.pdf', 'application/pdf', 0, 'archivos/gestiones-2021-adecracedim.pdf', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'));
        
        INSERT INTO post_meta (id, post_id, organization_id, key, value)
        VALUES ('96813885-44a6-4deb-8fb5-9451fab22087', '45d0c758-ad96-42aa-ab44-11fcdf0a81ed', 'org-adecra', 'attached_pdf_id', 'b5299194-625a-46be-825a-23b4289b179c');
        
        INSERT INTO term_relationships (post_id, term_id, term_order)
        VALUES ('45d0c758-ad96-42aa-ab44-11fcdf0a81ed', 'cat-lib-gestiones', 0);
        
        UPDATE terms SET count = count + 1 WHERE id = 'cat-lib-gestiones';
        
        -- Post: Indice de Costos I trim 2023
        INSERT INTO posts (id, type, slug, title, content, status, author_id, organization_id, created_at, updated_at, published_at)
        VALUES ('ef0e0074-67ca-46c4-bde8-4c68a616e814', 'document', 'indice-de-costos-i-trim-2023', 'Indice de Costos I trim 2023', 'Documento PDF: Indice-de-Costos-I-trim-2023.pdf', 'published', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'), datetime('now'), datetime('now'));
        
        INSERT INTO media (id, filename, mime_type, size, r2_key, author_id, organization_id, created_at)
        VALUES ('84af3fe8-78e4-4a1a-83e0-304d8a6eba4e', 'Indice-de-Costos-I-trim-2023.pdf', 'application/pdf', 0, 'archivos/mas-buscados/Indice-de-Costos-I-trim-2023.pdf', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'));
        
        INSERT INTO post_meta (id, post_id, organization_id, key, value)
        VALUES ('c279844f-2be0-4524-9a67-5da615c4f2cd', 'ef0e0074-67ca-46c4-bde8-4c68a616e814', 'org-adecra', 'attached_pdf_id', '84af3fe8-78e4-4a1a-83e0-304d8a6eba4e');
        
        INSERT INTO term_relationships (post_id, term_id, term_order)
        VALUES ('ef0e0074-67ca-46c4-bde8-4c68a616e814', 'cat-lib-investigaciones', 0);
        
        UPDATE terms SET count = count + 1 WHERE id = 'cat-lib-investigaciones';
        
        -- Post: Indice de Costos II trim 2023
        INSERT INTO posts (id, type, slug, title, content, status, author_id, organization_id, created_at, updated_at, published_at)
        VALUES ('398ea5d5-266d-4a11-8ca5-7d9162acf6c9', 'document', 'indice-de-costos-ii-trim-2023', 'Indice de Costos II trim 2023', 'Documento PDF: Indice-de-Costos-II-trim-2023.pdf', 'published', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'), datetime('now'), datetime('now'));
        
        INSERT INTO media (id, filename, mime_type, size, r2_key, author_id, organization_id, created_at)
        VALUES ('5ffade96-d3e5-4bbf-8623-f562381392de', 'Indice-de-Costos-II-trim-2023.pdf', 'application/pdf', 0, 'archivos/mas-buscados/Indice-de-Costos-II-trim-2023.pdf', 'BwLWPRHWGtqLzKSZTlcNF', 'org-adecra', datetime('now'));
        
        INSERT INTO post_meta (id, post_id, organization_id, key, value)
        VALUES ('2b4f9a97-03ae-4cba-aaa0-885a3b0c4ccd', '398ea5d5-266d-4a11-8ca5-7d9162acf6c9', 'org-adecra', 'attached_pdf_id', '5ffade96-d3e5-4bbf-8623-f562381392de');
        
        INSERT INTO term_relationships (post_id, term_id, term_order)
        VALUES ('398ea5d5-266d-4a11-8ca5-7d9162acf6c9', 'cat-lib-investigaciones', 0);
        
        UPDATE terms SET count = count + 1 WHERE id = 'cat-lib-investigaciones';
        
