// Sets the official website of the NIRF colleges added on 22 Dec 2026
// (prisma/seed-nirf-colleges.ts). Each URL was checked: it loads and names the
// college. Only fills an EMPTY website, so admin edits are never overwritten.
// Run: npx tsx scripts/set-nirf-college-websites.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const WEBSITES: Record<string, string> = {
  "upes-dehradun": "https://www.upes.ac.in",
  "koneru-lakshmaiah-education-foundation-kl-university": "https://www.kluniversity.in",
  "indian-institute-of-space-science-and-technology": "https://www.iist.ac.in",
  "national-institute-of-technology-srinagar": "https://nitsri.ac.in",
  "national-institute-of-technology-delhi": "https://nitdelhi.ac.in",
  "m-s-ramaiah-institute-of-technology": "https://www.msrit.edu",
  "manipal-institute-of-technology": "https://www.manipal.edu",
  "madan-mohan-malaviya-university-of-technology": "https://www.mmmut.ac.in",
  "national-institute-of-technology-jamshedpur": "https://www.nitjsr.ac.in",
  "sri-sivasubramaniya-nadar-college-of-engineering": "https://www.ssn.edu.in",
  "sathyabama-institute-of-science-and-technology": "https://www.sathyabama.ac.in",
  "vignans-foundation-for-science-technology-and-research": "https://vignan.ac.in",
  "sant-longowal-institute-of-engineering-and-technology": "https://sliet.ac.in",
  "manipal-university-jaipur": "https://jaipur.manipal.edu",
  "national-institute-of-technology-meghalaya": "https://www.nitm.ac.in",
  "chitkara-university": "https://www.chitkara.edu.in",
  "indian-agricultural-research-institute": "https://www.iari.res.in",
  "saveetha-institute-of-medical-and-technical-sciences": "https://www.saveetha.com",
  "rajiv-gandhi-institute-of-petroleum-technology": "https://www.rgipt.ac.in",
  "jain-university-bengaluru": "https://www.jainuniversity.ac.in",
  "university-of-kerala": "https://www.keralauniversity.ac.in",
  "university-of-kashmir": "https://www.kashmiruniversity.net",
  "jss-academy-of-higher-education-and-research": "https://jssuni.edu.in",
  "cv-raman-global-university": "https://cgu-odisha.ac.in",
  "siksha-o-anusandhan": "https://www.soa.ac.in",
  "sri-krishna-college-of-engineering-and-technology": "https://skcet.ac.in",
  "dr-d-y-patil-vidyapeeth-pune": "https://www.dpu.edu.in",
  "andhra-university": "https://www.andhrauniversity.edu.in",
  "symbiosis-institute-of-business-management": "https://www.sibmpune.edu.in",
  "bharati-vidyapeeth-pune": "https://www.bvuniversity.edu.in",
  "indian-institute-of-management-jammu": "https://www.iimj.ac.in",
  "indian-institute-of-management-mumbai": "https://www.iimmumbai.ac.in",
  "vel-tech-rangarajan-dr-sagunthala-r-and-d-institute-of-science-and-technology": "https://www.veltech.edu.in",
  "indian-institute-of-management-sambalpur": "https://iimsambalpur.ac.in",
  "gauhati-university": "https://gauhati.ac.in",
  "international-management-institute-new-delhi": "https://www.imi.edu",
  "goa-institute-of-management": "https://gim.ac.in",
  "indian-institute-of-management-bodh-gaya": "https://iimbg.ac.in",
  "international-management-institute-kolkata": "https://www.imi-k.edu.in",
  "alagappa-university": "https://alagappauniversity.ac.in",
  "central-university-of-south-bihar": "https://www.cusb.ac.in",
  "sree-chitra-tirunal-institute-for-medical-sciences-and-technology": "https://www.sctimst.ac.in",
  "t-a-pai-management-institute": "https://www.tapmi.edu.in",
  "alliance-university": "https://www.alliance.edu.in",
  "all-india-institute-of-medical-sciences-bhopal": "https://www.aiimsbhopal.edu.in",
  "vardhman-mahavir-medical-college-and-safdarjung-hospital": "https://vmmc-sjh.mohfw.gov.in",
  "institute-of-liver-and-biliary-sciences": "https://www.ilbs.in",
  "all-india-institute-of-medical-sciences-raipur": "https://www.aiimsraipur.edu.in",
  "sanjay-gandhi-postgraduate-institute-of-medical-sciences": "https://sgpgims.org.in",
  "bharathiar-university": "https://b-u.ac.in",
  "hans-raj-college": "https://www.hansrajcollege.ac.in",
  "mica": "https://www.mica.ac.in",
  "government-medical-college-and-hospital-chandigarh": "https://gmch.gov.in",
  "jaipuria-institute-of-management": "https://www.jaipuria.ac.in",
  "atma-ram-sanatan-dharm-college": "https://www.arsdcollege.ac.in",
  "ramakrishna-mission-vivekananda-centenary-college": "https://www.rkmvccrahara.org",
  "maharishi-markandeshwar-university-mullana": "https://www.mmumullana.org",
  "rajagiri-college-of-social-sciences": "https://www.rajagiri.edu",
  "kirori-mal-college": "https://kmc.du.ac.in",
  "psg-college-of-arts-and-science": "https://www.psgcas.ac.in",
  "thiagarajar-college": "https://www.tcarts.in",
  "ramakrishna-mission-vidyamandira": "https://www.vidyamandira.ac.in",
  "deshbandhu-college": "https://www.deshbandhucollege.ac.in",
  "national-university-of-study-and-research-in-law-ranchi": "https://nusrlranchi.ac.in",
  "acharya-narendra-dev-college": "https://www.andcollege.du.ac.in",
  "delhi-college-of-arts-and-commerce": "https://www.dcac.du.ac.in",
  "daulat-ram-college": "https://dr.du.ac.in",
  "xim-university": "https://xim.edu.in",
  "sri-guru-gobind-singh-college-of-commerce": "https://www.sggscc.ac.in",
  "sri-guru-tegh-bahadur-khalsa-college": "https://www.sgtbkhalsadu.ac.in",
  "dayanand-medical-college": "https://www.dmch.edu",
  "psgr-krishnammal-college-for-women": "https://www.psgrkcw.ac.in",
  "kristu-jayanti-college": "https://www.kristujayanti.edu.in",
  "lady-irwin-college": "https://www.ladyirwin.edu.in",
  "gargi-college": "https://gargicollege.in",
  "ramanujan-college": "https://ramanujancollege.ac.in",
  "srm-institute-of-science-and-technology": "https://www.srmist.edu.in",
  "sastra-deemed-university": "https://www.sastra.edu",
  "maitreyi-college": "https://maitreyi.ac.in",
  "dyal-singh-college": "https://www.dsc.du.ac.in",
  "mahatma-gandhi-university-kottayam": "https://www.mgu.ac.in"
};

async function main() {
  let set = 0;
  for (const [slug, website] of Object.entries(WEBSITES)) {
    const r = await prisma.institution.updateMany({ where: { slug, website: null }, data: { website } });
    set += r.count;
  }
  console.log(`Websites set for ${set} colleges (${Object.keys(WEBSITES).length} in list).`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
