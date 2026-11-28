#ifndef PAGER_OPT_H
#define PAGER_OPT_H

#include "pager/pager.h"
#include <map>

class PagerOPT : Pager {

    public:
    using Pager::Pager;
    saida_pag access() override;
};

#endif
