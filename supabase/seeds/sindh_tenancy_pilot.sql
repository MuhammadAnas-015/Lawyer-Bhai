-- Source-reviewed summaries for the Sindh tenancy pilot. See source_url for the statute.
-- Vectors are populated separately with the configured embedding model.
insert into public.legal_catalog_sections
  (act_key, act_name, jurisdiction, revision, language, section_num, title, body, category, source_url, effective_from, verified)
select 'sind-rented-premises-ordinance-1979', 'Sind Rented Premises Ordinance, 1979', 'sindh', 'official-summary-2026-11-29', 'en', section_num, title, body, 'Property', 'https://www.sindhlaws.gov.pk/setup/publications_SindhCode/PUB-15-000484.pdf', date '1979-11-21', true
from (values
  ('5', 'Agreement between landlord and tenant', 'The tenancy agreement is to be in writing. Where registration is not compulsory, the section provides for attestation, signature and seal by the local Rent Controller, a Civil Judge or a First Class Magistrate. A certified copy of the registered deed or the original attested agreement, as applicable, is specified as evidence of the relationship.'),
  ('10', 'Payment of rent', 'Use the payment date agreed by both parties. If there is no agreed date, the section specifies payment by the tenth of the following month. The landlord provides a written acknowledgement. If the landlord refuses or avoids acceptance, the section describes postal money order or deposit with the Rent Controller, and identifies receipts as proof.'),
  ('11', 'Discontinuance of amenities and services', 'The section restricts a landlord from stopping services such as electricity, gas or water. It allows exceptions for the tenant’s prior consent, a requisition by the relevant authority, or a direction by the Rent Controller. The tenant can apply to the Controller for restoration.'),
  ('12', 'Repairs', 'Subject to the agreement, a tenant may apply to the Rent Controller when the landlord fails to make necessary repairs. The Controller may authorize the tenant to carry out the work and deduct its cost from rent. The section also addresses repairs ordered by a competent authority and deduction of costs that the authority certifies.'),
  ('13', 'Eviction', 'A tenant in possession may be evicted only through the process provided by this Ordinance. This section does not list all grounds for eviction or authorize removal outside the statutory procedure.')
) as seed(section_num, title, body)
on conflict (jurisdiction, act_key, revision, language, section_num) do nothing;
