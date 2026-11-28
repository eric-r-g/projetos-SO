#include "pager/pagerOPT.h"


saida_pag PagerOPT::access() {
    std::map <int, int> next_ocorr;
    std::map <int, int> t_entr;

    for (int i = 0; i < accseq.size(); i++) {
    acc a = accseq[i];
    
	if (!pages.count(a.page_id)) {
	    if (!available) {
            int id_rem = *(pages.begin());
            for(int p_id : pages){
                if(next_ocorr[p_id] > next_ocorr[id_rem] || 
                    (next_ocorr[p_id] == next_ocorr[id_rem] && 
                    t_entr[p_id] < t_entr[id_rem])){
                    id_rem = p_id;
                }
            }
            treat_dirty(id_rem);
            pages.erase(id_rem);
            available++;
	    }

        t_entr[a.page_id] = i;
        pages.insert(a.page_id);
        available--;
	} else {
        sp.horms.push_back(HIT);
	}

    next_ocorr[a.page_id] = accseq.size() + 1;
    for(int j = i + 1; j < accseq.size(); j++){
        if(accseq[j].page_id == a.page_id){
            next_ocorr[a.page_id] = j;
            break;
        }
    }

	if (a.at == WRITE) {
	    dirty.insert(a.page_id);
    }
    }

    return sp;
};
